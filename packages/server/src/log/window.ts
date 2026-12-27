// What the window (or the system's log, for a service) is told in plain
// words.

export function toWindow(line: string): void {
  process.stdout.write(`${line}\n`);
}

export function toErrors(line: string): void {
  process.stderr.write(`${line}\n`);
}
