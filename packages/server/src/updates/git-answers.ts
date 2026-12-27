// What git answers, as the updates read it.

import { run } from "@software-factory/core";

import type { Git } from "./project-updates.ts";

// Runs git in the folder and keeps its whole answer, never waiting for a
// password prompt nobody sees.
export function gitIn(root: string): Git {
  return async (args) => {
    try {
      const out = await run("git", ["-C", root, ...args], {
        env: { GIT_TERMINAL_PROMPT: "0" },
      });
      return { ok: true, log: linesOf(out) };
    } catch (error) {
      return { ok: false, log: linesOf(String(error)) };
    }
  };
}

function linesOf(text: string): string[] {
  return text.split(/\r?\n/).filter((line) => line.trim() !== "");
}

// "Merge pull request #51 from …" says little; its title is the body's first line.
export function titlesOf(log: string): string[] {
  return log
    .split("\x1e")
    .map((entry) => entry.trim())
    .filter((entry) => entry !== "")
    .map((entry) => {
      const [subject = "", body = ""] = entry.split("\x1f");
      const title = body.trim().split("\n")[0]?.trim() ?? "";
      return subject.startsWith("Merge pull request") && title
        ? title
        : subject;
    });
}

// npm's lock file, anywhere in the project: written by npm install, never
// by hand.
export function isLockFile(file: string): boolean {
  return file === "package-lock.json" || file.endsWith("/package-lock.json");
}

// git lists the files it refuses to overwrite one per line, indented.
export function filesInTheWay(log: string[]): string[] {
  return log
    .filter((line) => /^\s+\S/.test(line))
    .map((line) => line.trim())
    .filter(
      (line) => !line.startsWith("Please") && !line.startsWith("Aborting"),
    );
}
