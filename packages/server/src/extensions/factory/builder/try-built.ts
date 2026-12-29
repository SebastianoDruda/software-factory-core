// What a card that changes a product with a built version is tried on
// (product.json's `tryBuilt`): which products that is, what Try it is told,
// and their check, which opens the built version without AI before Try it
// looks. What breaks only when built is then repaired on the card that
// caused it, not found when a release holds everything up.

import { join } from "node:path";

import {
  type Available,
  FACTORY_FOLDER,
  loadFactory,
  type Product,
} from "@software-factory/core";

import { problemsOf } from "./built-problems.ts";
import { alsoWithout, type WithoutCard } from "./built-without-card.ts";
import { checkEnvIn } from "./copy-addresses.ts";
import { installIfStale } from "./install.ts";
import { alsoFolders, touchesAny } from "./touches.ts";

// The last lines of a failed check, sent back to Build.
const LAST_LINES = 60;

// The products whose built version the changed files call for; the files are
// asked for only when a product has one.
export async function builtToTry(
  copy: string,
  available: Available,
  changedOf: () => Promise<string[]>,
): Promise<Product[]> {
  const loaded = loadFactory(join(copy, FACTORY_FOLDER), available);
  if ("problem" in loaded) return [];
  if (!loaded.products.some((product) => product.tryBuilt)) return [];
  const changed = await changedOf();
  return loaded.products.filter((product) => {
    const { tryBuilt } = product;
    if (!tryBuilt) return false;
    const folders = tryBuilt.when
      ? alsoFolders(copy, { alsoChecks: tryBuilt.when })
      : [product.folder];
    return touchesAny(copy, folders, changed);
  });
}

export function builtSection(products: Product[]): string {
  const lines = products.flatMap((product) =>
    product.tryBuilt?.about
      ? [`- **${product.name}** (\`${product.id}\`): ${product.tryBuilt.about}`]
      : [],
  );
  return lines.length > 0
    ? `## Try the built version\n\n${lines.join("\n")}`
    : "";
}

export type BuiltChecked = {
  // What Build gets; null when nothing failed that is the card's own.
  report: string | null;
  // What fails without the card's change too, said to Try it.
  outside: string[];
};

// The products' checks, one after the other, until one fails because of the
// card. A failure is run again, then without the card's change
// (built-without-card.ts). `started`: the copy's products run, started with
// their `tryBuilt` settings.
export async function checkBuilt(
  products: Product[],
  options: WithoutCard & { started: boolean },
): Promise<BuiltChecked> {
  const outside: string[] = [];
  for (const product of products) {
    const command = product.tryBuilt?.check;
    if (!command) continue;
    options.onActivity(`Checking the built ${product.name}: ${command}`);
    let said = await runCheck(product, command, options);
    if (said.ok) continue;
    options.onActivity(
      `The check of the built ${product.name} failed; running it again`,
    );
    said = await runCheck(product, command, options);
    if (said.ok) {
      options.onActivity(
        `The check of the built ${product.name} passed the second time`,
      );
      continue;
    }
    const problems = problemsOf(said.output);
    const others = await alsoWithout(options, product, problems);
    if (others.length === 0)
      return { report: reportOf(product, command, said.output), outside };
    const lines = others.map((one) => one.line);
    outside.push(...lines);
    const own = problems.filter(
      (one) => !others.some((other) => other.same === one.same),
    );
    if (own.length > 0) {
      const report = reportOf(
        product,
        command,
        own.map((one) => one.line).join("\n"),
      );
      return {
        report: `${report}\n\nThese fail without the card's change too, so they are not this card's: leave them.\n\n\`\`\`\n${lines.join("\n")}\n\`\`\``,
        outside,
      };
    }
    options.onActivity(
      `The built ${product.name} fails the same way without the card's change; the card carries on`,
    );
  }
  return { report: null, outside };
}

async function runCheck(
  product: Product,
  command: string,
  { copy, available, shell, started }: WithoutCard & { started: boolean },
) {
  const install = await installIfStale(copy, product.folder, shell);
  if (!install.ok) return install;
  return await shell(product.folder, command, {
    ...checkEnvIn(copy, available, [product]),
    ...(started ? { FACTORY_PRODUCTS_BUILT: "1" } : {}),
  });
}

export function outsideSection(lines: string[]): string {
  return lines.length > 0
    ? `## Not this card's\n\nThe factory's check of the built version fails this way without the card's change too, and the owner has a card for it. Do not send this card back for it:\n\n\`\`\`\n${lines.join("\n")}\n\`\`\``
    : "";
}

function reportOf(product: Product, command: string, output: string): string {
  const last = output.trim().split("\n").slice(-LAST_LINES).join("\n");
  return `The built version of ${product.name} does not work. The factory opened it before anybody tried the card (\`${command}\` in the product's folder), and it failed:

\`\`\`
${last}
\`\`\``;
}
