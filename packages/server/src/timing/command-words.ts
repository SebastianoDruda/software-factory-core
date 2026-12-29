// The words after `--`, as the command line to run.

// One word is a command line as it is; several are put back together.
export function commandLine(words: string[]): string {
  if (words.length === 1) return words[0] ?? "";
  const quote = process.platform === "win32" ? '"' : "'";
  return words
    .map((word) =>
      /^[\w@%+=:,./-]+$/.test(word)
        ? word
        : `${quote}${word.replaceAll("'", "'\\''")}${quote}`,
    )
    .join(" ");
}
