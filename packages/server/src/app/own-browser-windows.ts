// What Windows says about the owner's own browser (own-browser.ts): which
// program holds a connection, every program running, and whether a file's
// maker signed it.

import { win32 } from "node:path";

import { output } from "./program-output.ts";
import type { Program } from "./own-browser.ts";

// Where a browser installs itself in the user's own folder (%LOCALAPPDATA%).
const OWN_FOLDERS = [
  /^google\\chrome( sxs| beta| dev)?\\application\\chrome\.exe$/,
  /^bravesoftware\\brave-browser(-beta|-nightly)?\\application\\brave\.exe$/,
  /^microsoft\\edge( sxs| beta| dev)?\\application\\msedge\.exe$/,
  /^chromium\\application\\chrome\.exe$/,
  /^mozilla firefox\\firefox\.exe$/,
  /^programs\\opera( gx)?\\(\d[\d.]*\\)?opera\.exe$/,
  /^vivaldi\\application\\vivaldi\.exe$/,
  /^zen browser\\zen\.exe$/,
];
const PROGRAMS =
  /\\(brave|chrome|chromium|firefox|msedge|opera|vivaldi|zen)\.exe$/;

export type WindowsFolders = {
  // The Program Files folders: only an administrator writes there.
  programFiles: readonly string[];
  localAppData: string;
};

export const windowsFolders = (
  env: NodeJS.ProcessEnv = process.env,
): WindowsFolders => ({
  programFiles: [
    env.ProgramFiles,
    env["ProgramFiles(x86)"],
    env.ProgramW6432,
  ].filter((one): one is string => Boolean(one)),
  localAppData: env.LOCALAPPDATA ?? "",
});

const inside = (path: string, folder: string): string | null => {
  const start = `${folder.toLowerCase()}\\`;
  return folder !== "" && path.startsWith(start)
    ? path.slice(start.length)
    : null;
};

// Whether this program is an installed browser; `check` names a file whose
// signature must hold, for one in the user's own folder, which anybody
// running as them can write.
export function installedOnWindows(
  file: string,
  { programFiles, localAppData }: WindowsFolders,
): { check: string | null } | null {
  const path = win32.normalize(file).toLowerCase();
  if (
    PROGRAMS.test(path) &&
    programFiles.some((folder) => inside(path, folder) !== null)
  )
    return { check: null };
  const own = inside(path, localAppData);
  return own !== null && OWN_FOLDERS.some((one) => one.test(own))
    ? { check: file }
    : null;
}

// From `netstat -ano`: the program whose own end has this port. The state's
// name is in the computer's language, so it is not read.
export function holderInNetstat(said: string, port: number): number | null {
  for (const line of said.split("\n")) {
    const [kind, local, other, ...rest] = line.trim().split(/\s+/);
    const pid = Number(rest.at(-1));
    if (
      kind === "TCP" &&
      local?.endsWith(`:${String(port)}`) &&
      !other?.endsWith(":0") &&
      pid > 0
    )
      return pid;
  }
  return null;
}

const system32 = (): string =>
  win32.join(process.env.SystemRoot ?? "C:\\Windows", "System32");

const powershell = (command: string, env?: NodeJS.ProcessEnv) =>
  output(
    win32.join(system32(), "WindowsPowerShell", "v1.0", "powershell.exe"),
    [
      "-NoProfile",
      "-NonInteractive",
      "-Command",
      `[Console]::OutputEncoding = [Text.Encoding]::UTF8; ${command}`,
    ],
    env,
  );

export const holderOnWindows = async (port: number): Promise<number | null> =>
  holderInNetstat(
    await output(win32.join(system32(), "netstat.exe"), ["-ano"]),
    port,
  );

type Row = {
  ProcessId: number;
  ParentProcessId: number;
  ExecutablePath: string | null;
  CommandLine: string | null;
};

// Every program running, with its file.
export function programsIn(json: string): (Program & { file: string })[] {
  let rows: Row[];
  try {
    rows = [JSON.parse(json) as Row | Row[]].flat();
  } catch {
    return [];
  }
  return rows.map((row) => ({
    pid: row.ProcessId,
    parent: row.ParentProcessId,
    command: row.CommandLine ?? "",
    file: row.ExecutablePath ?? "",
  }));
}

export const programsOnWindows = async () =>
  programsIn(
    await powershell(
      "Get-CimInstance Win32_Process | Select-Object ProcessId,ParentProcessId,ExecutablePath,CommandLine | ConvertTo-Json -Compress",
    ),
  );

// The path goes in by the environment, so it is never read as a command.
export const signedOnWindows = async (file: string): Promise<boolean> =>
  (
    await powershell(
      "(Get-AuthenticodeSignature -LiteralPath $env:KOBBLE_FILE).Status",
      { ...process.env, KOBBLE_FILE: file },
    )
  ).trim() === "Valid";
