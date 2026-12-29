import assert from "node:assert/strict";
import { test } from "node:test";

import { Linter } from "eslint";
import tseslint from "typescript-eslint";

// The lint rule of waiting.md: a button's action hands its promise back, also
// through a part of our own. Its selectors are read from eslint.config.mjs and
// run alone, without types, so this stays quick.

const config = (await import(
  new URL("../../../eslint.config.mjs", import.meta.url).href
)) as { default: Linter.Config[] };
const rule = config.default
  .map((one) => one.rules?.["no-restricted-syntax"])
  .find((one) => JSON.stringify(one ?? null).includes("Hand the promise back"));

const refused = (code: string) => {
  const linter = new Linter();
  const found = linter.verify(
    code,
    {
      files: ["**/*.tsx"],
      languageOptions: {
        parser: tseslint.parser,
        parserOptions: { ecmaFeatures: { jsx: true } },
      },
      rules: { "no-restricted-syntax": rule ?? "off" },
    },
    { filename: "some.tsx" },
  );
  return found.map((one) => one.message);
};

test("a dropped promise in a button's action is refused, with what to do", () => {
  for (const code of [
    "<RunOffer panel={panel} onRun={() => void open.run()} />;",
    "<Button onClick={() => void save()} />;",
    "<Button onClick={() => { void act('remove'); }} />;",
    "<Box onStop={() => void open?.stop()} />;",
    "const acts = { onGoBack: (commit) => void act(commit) };",
  ])
    assert.match(refused(code)[0] ?? "", /Hand the promise back/, code);
});

test("a handed-back promise, going to a page and copying are allowed", () => {
  for (const code of [
    "<RunOffer panel={panel} onRun={() => open.run()} />;",
    "<Button onClick={save} />;",
    "<Button onClick={() => void navigate('/factory')} />;",
    "<Button onClick={() => void navigator.clipboard.writeText(x).then(done)} />;",
    "<form onSubmit={(event) => void send(event)} />;",
    "<Input onChange={() => void save()} />;",
    "<button onClick={() => void act('back')} />;",
  ])
    assert.deepEqual(refused(code), [], code);
});
