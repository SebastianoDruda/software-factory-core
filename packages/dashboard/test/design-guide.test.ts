import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { ESLint } from "eslint";

import { designPages } from "../docs-examples.ts";

// What keeps a new screen from drifting away from the design guide.

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const PARTS = join(ROOT, "packages/dashboard/src/components");

function partsIn(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) return partsIn(path);
    return path.endsWith(".tsx")
      ? [relative(ROOT, path).split(sep).join("/")]
      : [];
  });
}

test("every shared part is on a page of the guide or in its list", () => {
  const guide = designPages()
    .map((page) => page.markdown)
    .join("\n");
  const unnamed = partsIn(PARTS).filter(
    (part) => !guide.includes(`\`${part}\``),
  );
  assert.deepEqual(unnamed, []);
});

// Read with the repository's own lint setup, as if it were a real screen. Only
// the rule asked about runs, without type information: the rest takes most of
// the time, and on a busy computer longer than a test may.
const RULE = "no-restricted-syntax";
const lint = new ESLint({
  cwd: ROOT,
  ruleFilter: ({ ruleId }) => ruleId === RULE,
  overrideConfig: {
    languageOptions: { parserOptions: { projectService: false } },
  },
});

async function refused(button: string): Promise<boolean> {
  const file = join(PARTS, "field.tsx");
  const source = `${readFileSync(file, "utf8")}
export const Probe = ({ on }: Readonly<{ on: boolean }>) => (${button});
`;
  const [result] = await lint.lintText(source, { filePath: file });
  assert.deepEqual(
    (result?.messages ?? []).filter((one) => one.fatal),
    [],
  );
  return (result?.messages ?? []).some((one) => one.ruleId === RULE);
}

test("the lint rule refuses a button that shapes itself", async () => {
  for (const wrong of [
    '<Button className="ml-auto h-9" />',
    '<Button className="rounded-full" />',
    '<Button className="text-[11px]" />',
    '<Button className={on ? "sm:size-10" : "w-fit"} />',
    "<Button className={`text-xs ${String(on)}`} />",
  ])
    assert.equal(await refused(wrong), true, wrong);
  assert.equal(
    await refused(
      '<Button className="ml-auto text-muted-foreground max-sm:sr-only" />',
    ),
    false,
  );
});
