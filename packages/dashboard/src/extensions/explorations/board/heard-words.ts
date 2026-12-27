// What was heard as the card shows it: the signs a source leaves in it (small
// print in <sub>, other tags, comments) never show.

export function heardWords(text: string): string {
  return text
    .replace(/<sub>[\s\S]*?<\/sub>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\/?[a-z][^<>]*>/gi, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
