// What a turn added to the shared memory (and the design pages), so Kobble can
// say it in the chat and take it back: the new lines, and taking one out.

import { type Files, MEMORY_PATH, put, README_PATH, textOf } from "./files.ts";

export type Added = { path: string; line: string; was?: string };

// The most Kobble says after one turn: what is remembered is written once a
// topic is settled, and all of it can be taken out.
const MOST = 8;

// A page's sentences and list items that say something, each with the lines it
// stands on: a page wraps them, and half a sentence says nothing. Headings and
// what is in code are not among them.
type Said = { words: string; from: number; to: number };

const STARTS = /^([-*+]|\d+\.|\||>)/;

function saying(text: string): Said[] {
  const said: Said[] = [];
  let code = false;
  let open: Said | null = null;
  text.split("\n").forEach((raw, at) => {
    const line = raw.trim();
    const fence = line.startsWith("```");
    if (fence) code = !code;
    if (fence || code || !line || line.startsWith("#")) open = null;
    else if (open && !STARTS.test(line)) {
      open.words = `${open.words} ${line}`;
      open.to = at + 1;
    } else {
      open = { words: line, from: at, to: at + 1 };
      said.push(open);
    }
  });
  return said;
}

const wordsOf = (text: string): string[] =>
  saying(text).map((one) => one.words);

const termsOf = (line: string): string[] =>
  line.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

// Whether a line is what is left of one that stood there: nothing in it is new.
function leftOf(line: string, old: string): boolean {
  const there = new Set(termsOf(old));
  const words = termsOf(line);
  return words.length * 2 > there.size && words.every((one) => there.has(one));
}

// The lines a page now says that are news, and what they replaced. Where a
// sentence now says less (a case of it goes another way), that shorter one was
// said already: it is not news, and taking it out would lose it.
function newsOf(fresh: string[], gone: string[]) {
  const news = fresh.filter((line) => !gone.some((old) => leftOf(line, old)));
  // One sentence reworded alone is news, also when it only lost words.
  const shortened = news.length > 0 && news.length < fresh.length;
  const lines = shortened ? news : fresh;
  // One line for one, or for what a shortened one left behind: Forget it
  // brings the old words back.
  const whole = lines.length === 1 && (shortened || gone.length === 1);
  return { lines, was: whole ? gone.join("\n") : undefined };
}

export function addedLines(before: Files, after: Files): Added[] {
  const added = [...after].flatMap(([path, text]) => {
    if (path === README_PATH) return [];
    const had = wordsOf(before.get(path) ?? "");
    const has = wordsOf(text);
    const fresh = has.filter((line) => !had.includes(line));
    const gone = had.filter((line) => !has.includes(line));
    const { lines, was } = newsOf(fresh, gone);
    return lines.map((line) => ({ path, line, ...(was ? { was } : {}) }));
  });
  return added.slice(0, MOST);
}

// Takes a line out again (or puts back the one it replaced). A file of the
// memory with nothing left to say goes with it.
export function takeBack(project: string, { path, line, was }: Added): void {
  const text = textOf(project, path);
  if (text === null) return;
  const found = saying(text).find((one) => one.words === line);
  if (!found) return;
  const lines = text.split("\n");
  lines.splice(found.from, found.to - found.from, ...(was ? [was] : []));
  const next = lines.join("\n");
  const empty = saying(next).length === 0 && path.startsWith(`${MEMORY_PATH}/`);
  put(project, path, empty ? null : next);
}
