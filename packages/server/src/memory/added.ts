// What a turn added to the shared memory (and the design pages), so Kobble can
// say it in the chat and take it back: the new lines, and taking one out.

import { type Files, MEMORY_PATH, put, README_PATH, textOf } from "./files.ts";

export type Added = { path: string; line: string; was?: string };

// The most Kobble says after one turn: what is remembered is written once a
// topic is settled, and all of it can be taken out.
const MOST = 8;

// A page's lines that say something: not headings, not what is in code.
function saying(text: string): string[] {
  let code = false;
  return text.split("\n").flatMap((raw) => {
    const line = raw.trim();
    if (line.startsWith("```")) {
      code = !code;
      return [];
    }
    return code || !line || line.startsWith("#") ? [] : [line];
  });
}

export function addedLines(before: Files, after: Files): Added[] {
  const added = [...after].flatMap(([path, text]) => {
    if (path === README_PATH) return [];
    const had = saying(before.get(path) ?? "");
    const has = saying(text);
    const fresh = has.filter((line) => !had.includes(line));
    const gone = had.filter((line) => !has.includes(line));
    // One line for one line is that line made better: Forget it brings the
    // old one back.
    const was = fresh.length === 1 && gone.length === 1 ? gone[0] : undefined;
    return fresh.map((line) => ({ path, line, ...(was ? { was } : {}) }));
  });
  return added.slice(0, MOST);
}

// Takes a line out again (or puts back the one it replaced). A file of the
// memory with nothing left to say goes with it.
export function takeBack(project: string, { path, line, was }: Added): void {
  const text = textOf(project, path);
  if (text === null) return;
  const lines = text.split("\n");
  const at = lines.findIndex((one) => one.trim() === line);
  if (at < 0) return;
  lines.splice(at, 1, ...(was ? [was] : []));
  const next = lines.join("\n");
  const empty = saying(next).length === 0 && path.startsWith(`${MEMORY_PATH}/`);
  put(project, path, empty ? null : next);
}
