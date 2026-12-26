// A page's text cut into what is read as it is and the examples drawn in it:
// code blocks written ```tsx example|good|not|live: words.

export type ExampleKind = "example" | "good" | "not" | "live";

export type Example = { kind: ExampleKind; words: string; code: string };

export type Block = { text: string } | { examples: Example[] };

const FENCE =
  /^```tsx (example|good|not|live)(?::([^\n]*))?\n([\s\S]*?)^```$/gm;

export function examplesIn(text: string): Example[] {
  return [...text.matchAll(FENCE)].map((found) => ({
    kind: found[1] as ExampleKind,
    words: (found[2] ?? "").trim(),
    code: (found[3] ?? "").trim(),
  }));
}

// Examples that follow each other stand side by side; a live piece stands
// alone.
export function blocksOf(text: string): Block[] {
  const bits = text.split(FENCE);
  const blocks: Block[] = [];
  let row: Example[] = [];
  const close = () => {
    if (row.length > 0) blocks.push({ examples: row });
    row = [];
  };
  for (let at = 0; at < bits.length; at += 4) {
    const between = (bits[at] ?? "").trim();
    if (between) {
      close();
      blocks.push({ text: between });
    }
    const kind = bits[at + 1] as ExampleKind | undefined;
    if (!kind) continue;
    const words = (bits[at + 2] ?? "").trim();
    const example = { kind, words, code: (bits[at + 3] ?? "").trim() };
    if (kind === "live") close();
    row.push(example);
    if (kind === "live") close();
  }
  close();
  return blocks;
}
