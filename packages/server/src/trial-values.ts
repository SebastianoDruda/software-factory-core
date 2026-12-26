// What a product needs only to be tried (product.json's "setup", `for:
// "trying"`): a test account's key, an empty project's name. Kept on this
// computer in Kobble's home folder, outside every project, and given only to
// a card's trial copy when its products start (copy-servers.ts), which may
// then reach that entry's service and nothing else (outside/guard.ts). No
// agent reads the folder; the page only learns that a value is set.

import { createHash } from "node:crypto";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

import { kobbleHome, type Product, readProduct } from "@software-factory/core";

type Need = Product["setup"][number];

// What keeping a value needs of a product.
type Asking = Pick<Product, "id" | "name"> & { setup: Need[] };

type Kept = Record<
  string,
  { value?: string; reaches?: string[]; hidden?: boolean }
>;

// The main checkout of the repository the folder is in, also from one of its
// worktrees (a card's copy); the folder itself outside git.
export function checkoutOf(folder: string): string {
  const start = realpathSync(folder);
  for (let at = start; ; at = dirname(at)) {
    const git = join(at, ".git");
    if (existsSync(git)) {
      if (statSync(git).isDirectory()) return at;
      // A worktree's ".git" file: "gitdir: <main>/.git/worktrees/<name>".
      const named = /^gitdir: (.+)$/m.exec(readFileSync(git, "utf8"))?.[1];
      if (!named) return at;
      return dirname(resolve(at, named.trim(), "..", ".."));
    }
    if (dirname(at) === at) return start;
  }
}

const fileOf = (project: string, home: string) =>
  join(
    home,
    "trying",
    `${createHash("sha256").update(checkoutOf(project)).digest("hex").slice(0, 16)}.json`,
  );

function read(project: string, home: string): Kept {
  const file = fileOf(project, home);
  if (!existsSync(file)) return {};
  try {
    return JSON.parse(readFileSync(file, "utf8")) as Kept;
  } catch {
    return {};
  }
}

function change(
  project: string,
  home: string,
  id: string,
  to: Kept[string],
): void {
  const file = fileOf(project, home);
  mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
  const kept = { ...read(project, home), [id]: to };
  writeFileSync(file, `${JSON.stringify(kept, null, 2)}\n`, { mode: 0o600 });
  chmodSync(file, 0o600);
}

const idOf = (product: string, key: string) => `${product}/${key}`;

const wantedOf = (product: Pick<Asking, "setup">, key: string) =>
  product.setup.find((need) => need.for === "trying" && need.key === key);

// What the owner pasted, without the space around it; why it is not a value.
export function pasted(
  value: string,
): { problem: string } | { said: string } {
  const said = value.trim();
  if (said === "") return { problem: "Paste the key first." };
  if (/[\s"'#]/.test(said))
    return {
      problem: "This has spaces, quotes or # in it: copy only the key itself.",
    };
  return { said };
}

export function saveTrialValue(
  product: Asking,
  project: string,
  key: string,
  value: string,
  home: string = kobbleHome(),
): { problem: string } | { saved: true } {
  const need = wantedOf(product, key);
  if (!need)
    return { problem: `${product.name} does not ask for ${key} for trying.` };
  const checked = pasted(value);
  if ("problem" in checked) return checked;
  if (need.testKey && !checked.said.startsWith(need.testKey))
    return {
      problem: `This is not a test key: a test key starts with ${need.testKey}. Take it from the service's test side.`,
    };
  change(project, home, idOf(product.id, key), {
    value: checked.said,
    reaches: need.reaches,
  });
  return { saved: true };
}

// "Not now": it leaves Needs setup; Settings still has it.
export function hideTrialNeed(
  product: Asking,
  project: string,
  key: string,
  home: string = kobbleHome(),
): void {
  if (!wantedOf(product, key)) return;
  const id = idOf(product.id, key);
  change(project, home, id, { ...read(project, home)[id], hidden: true });
}

export function trialState(
  productId: string,
  project: string,
  key: string,
  home: string = kobbleHome(),
): { set: boolean; hidden: boolean } {
  const kept = read(project, home)[idOf(productId, key)];
  return { set: Boolean(kept?.value), hidden: kept?.hidden === true };
}

export function trialValue(
  project: string,
  productId: string,
  key: string,
  home: string = kobbleHome(),
): string | undefined {
  return read(project, home)[idOf(productId, key)]?.value;
}

// The settings a product's trial copy gets, and the hosts it may reach with
// them: those its own description names and the owner saw when saving.
export function trialSettings(
  product: Asking,
  project: string,
  home: string = kobbleHome(),
): { env: Record<string, string>; reach: string[] } {
  const kept = read(project, home);
  const set = product.setup.flatMap((need) => {
    const one = kept[idOf(product.id, need.key)];
    return need.for === "trying" && one?.value
      ? [{ need, value: one.value, seen: one.reaches ?? [] }]
      : [];
  });
  return {
    env: Object.fromEntries(set.map((one) => [one.need.key, one.value])),
    reach: [
      ...new Set(
        set.flatMap((one) =>
          one.need.reaches.filter((host) => one.seen.includes(host)),
        ),
      ),
    ],
  };
}

// The folders of the repository's other worktrees (the cards' copies).
function worktreesOf(project: string): string[] {
  const listed = join(checkoutOf(project), ".git", "worktrees");
  if (!existsSync(listed)) return [];
  return readdirSync(listed).flatMap((name) => {
    const file = join(listed, name, "gitdir");
    if (!existsSync(file)) return [];
    const folder = dirname(resolve(listed, name, readFileSync(file, "utf8").trim()));
    return existsSync(folder) ? [folder] : [];
  });
}

// The entries for trying that a card's copy adds to the product and its main
// does not have yet, so the owner hears of them before the card is merged.
export function addedByCopies(
  product: Pick<Product, "home" | "setup">,
  project: string,
): Need[] {
  const main = checkoutOf(project);
  const inProject = relative(main, realpathSync(product.home));
  const have = new Set(
    product.setup.map((need) => `${need.for}/${need.key}`),
  );
  const added: Need[] = [];
  for (const copy of worktreesOf(main)) {
    const file = join(copy, inProject, "product.json");
    if (!existsSync(file)) continue;
    const read = readProduct(file);
    if (!("product" in read)) continue;
    for (const need of read.product.setup) {
      const id = `${need.for}/${need.key}`;
      if (need.for !== "trying" || have.has(id)) continue;
      have.add(id);
      added.push(need);
    }
  }
  return added;
}
