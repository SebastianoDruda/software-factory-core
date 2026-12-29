// The memory reaches every agent here, in one place: each turn of each
// Claude Code or Codex session in a folder with a memory gets it
// (block.ts), again only once it changed. And what an agent that only reads
// is given to write it.

import { join } from "node:path";

import type { Claude, OwnShell, RunOptions } from "@software-factory/core";

import { memoryBlock } from "./block.ts";
import { designPagesOf, hasMemory, MEMORY_PATH } from "./files.ts";
import { waitingNotes } from "./state.ts";

export { keptFile } from "./files.ts";
export { waitingNotes };

function told(sent: Map<string, string>, options: RunOptions): RunOptions {
  const inFull = options.tools !== undefined && !options.tools.includes("Read");
  const block = memoryBlock(options.cwd, { inFull });
  if (block === null) return options;
  const id = options.session?.id;
  // A conversation that goes on has it, unless it changed since.
  if (id && options.session?.resume && sent.get(id) === block) return options;
  if (id) sent.set(id, block);
  return { ...options, prompt: `${options.prompt}\n\n${block}` };
}

export function withMemory<T extends Claude>(claude: T): T {
  const sent = new Map<string, string>();
  return new Proxy(claude, {
    get(target, key) {
      if (key === "run")
        return (options: RunOptions) => target.run(told(sent, options));
      const value: unknown = Reflect.get(target, key);
      return typeof value === "function"
        ? (value.bind(target) as unknown)
        : value;
    },
  });
}

// Said the moment it writes: told only at the start of a turn, Doodle mostly
// kept it to itself.
const AFTER_WRITE =
  "You just wrote in the shared memory or a design page. If somebody is talking with you, tell them now, before your next tool, in one short sentence in their language: “I'll remember that: …”. Not again if you just did.";

// An agent's rights with the memory and the design pages to write, for one
// that only reads; as they were where there is no memory.
// Kobble shows what `shown` agents write itself, so they are not told to say
// it.
export function writingMemory<
  T extends {
    tools?: string[];
    writable?: string[];
    afterWrite?: string;
    shell?: OwnShell;
  },
>(project: string, rights: T, shown = false): T {
  if (!hasMemory(project)) return rights;
  const places = [MEMORY_PATH, ...designPagesOf(project)].map((path) =>
    join(project, path),
  );
  return {
    ...rights,
    tools: [...new Set([...(rights.tools ?? []), "Edit", "Write"])],
    writable: [...(rights.writable ?? []), ...places],
    // Its hooks run in the shell too, and take an emptied file out.
    ...(rights.shell ? { shell: { ...rights.shell, memory: places } } : {}),
    ...(shown ? {} : { afterWrite: AFTER_WRITE }),
  };
}
