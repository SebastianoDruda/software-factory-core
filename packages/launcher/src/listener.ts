// Whose program is on a part's port: the folder it runs in, read from /proc
// on Linux and asked of lsof on macOS. Another copy of the same project (a second working
// copy, a worktree) uses the same ports, and its program must not be taken
// for this part's: it is said as a problem instead.

import { execFile } from "node:child_process";
import { realpathSync } from "node:fs";
import { isAbsolute, relative, resolve } from "node:path";
import { promisify } from "node:util";

import { holderInProc, linkOf } from "./proc-ports.ts";

import { LSOF } from "./system-tools.ts";

// How long lsof is waited for: on a busy computer it takes seconds. Nothing
// else waits for it, so Kobble goes on answering meanwhile.
const WITHIN_MS = 10_000;

// The folder the program listening on the port runs in, when it is not
// this part's (neither inside the part's folder nor around it); none when
// it is, or when it cannot be told. Waiting for it holds up nothing else.
export async function foreignFolder(
  port: number,
  folder: string,
  system: string = process.platform,
): Promise<string | null> {
  const running = await folderOn(port, system);
  if (!running) return null;
  // Both as they really are (on macOS /var is /private/var).
  const mine = real(resolve(folder));
  return within(running, mine) || within(mine, running) ? null : running;
}

// Whether the program listening on the port runs in this part's folder
// (or around it): this part, started outside the factory.
export async function runsHere(
  port: number,
  folder: string,
  system: string = process.platform,
): Promise<boolean> {
  const running = await folderOn(port, system);
  if (!running) return false;
  const mine = real(resolve(folder));
  return within(running, mine) || within(mine, running);
}

// The ports whose programs run inside this folder (the copy of a prototype
// the factory started before, say), lowest first; none when it cannot be
// told. Stricter than runsHere: a program around the folder is not taken.
export async function portsRunningIn(folder: string): Promise<number[]> {
  const listening = await listeningPorts();
  if (listening.size === 0) return [];
  const mine = real(resolve(folder));
  const ports = (await foldersOf(listening))
    .filter(([, cwd]) => within(real(cwd), mine))
    .flatMap(([pid]) => listening.get(pid) ?? []);
  return [...new Set(ports)].toSorted((a, b) => a - b);
}

// The programs that listen on TCP and run inside this folder (what a
// prototype's start left behind, say), by pid; none when it cannot be told.
export async function pidsRunningIn(folder: string): Promise<number[]> {
  const listening = await listeningPorts();
  if (listening.size === 0) return [];
  const mine = real(resolve(folder));
  return (await foldersOf(listening))
    .filter(([, cwd]) => within(real(cwd), mine))
    .map(([pid]) => Number(pid))
    .filter((pid) => pid > 0);
}

// What listens on TCP now: the ports of each program (by its pid).
async function listeningPorts(): Promise<Map<string, number[]>> {
  const listening = new Map<string, number[]>();
  for (const [pid, name] of await fields(["-nP", "-iTCP", "-sTCP:LISTEN"])) {
    const port = Number(name.split(":").at(-1));
    if (port > 0) listening.set(pid, [...(listening.get(pid) ?? []), port]);
  }
  return listening;
}

// The folder each of these programs runs in: the pairs of pid and folder.
function foldersOf(
  listening: Map<string, number[]>,
): Promise<[string, string][]> {
  return fields(["-a", "-p", [...listening.keys()].join(","), "-d", "cwd"]);
}

// What lsof says of each program (its pid, as `p` lines) and its name
// (`n` lines): the pairs, in order.
async function fields(args: string[]): Promise<[string, string][]> {
  const pairs: [string, string][] = [];
  let pid = "";
  for (const line of ((await ask([...args, "-Fpn"])) ?? "").split("\n")) {
    if (line.startsWith("p")) pid = line.slice(1);
    else if (line.startsWith("n") && pid) pairs.push([pid, line.slice(1)]);
  }
  return pairs;
}

function real(path: string): string {
  try {
    return realpathSync.native(path);
  } catch {
    return path;
  }
}

function within(inner: string, outer: string): boolean {
  const path = relative(outer, inner);
  return !path.startsWith("..") && !isAbsolute(path);
}

function folderInProc(port: number): string | null {
  const pid = holderInProc(port, { listening: true });
  const cwd = pid ? linkOf(`/proc/${String(pid)}/cwd`) : "";
  return cwd ? real(cwd) : null;
}

// The two questions to lsof: who listens on the port, and where it runs.
const listenerOf = (port: number) => [
  "-nP",
  `-iTCP:${String(port)}`,
  "-sTCP:LISTEN",
  "-t",
];
const cwdOf = (pid: string) => ["-a", "-p", pid, "-d", "cwd", "-Fn"];
const pidIn = (said: string | null) => said?.split("\n").find(Boolean);

function folderIn(said: string | null): string | null {
  const cwd = said?.split("\n").find((line) => line.startsWith("n"));
  return cwd ? real(cwd.slice(1)) : null;
}

// The folder the program on the port runs in; none when it cannot be told.
async function folderOn(port: number, system: string): Promise<string | null> {
  if (system === "linux") return folderInProc(port);
  const pid = pidIn(await ask(listenerOf(port)));
  return pid ? folderIn(await ask(cwdOf(pid))) : null;
}

async function ask(args: string[]): Promise<string | null> {
  try {
    const said = await promisify(execFile)(LSOF, args, {
      encoding: "utf8",
      timeout: WITHIN_MS,
    });
    return said.stdout;
  } catch (error) {
    const { code, stdout } = error as { code?: unknown; stdout?: string };
    return listedAnyway(code, stdout);
  }
}

// lsof ends with 1 when a program it was asked about is gone (one that
// just ended, on a busy computer), after listing the others: those count.
function listedAnyway(status: unknown, stdout?: string): string | null {
  return status === 1 && stdout ? stdout : null;
}
