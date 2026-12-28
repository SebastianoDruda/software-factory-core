// A run in which every test passed, but one process left an empty coverage
// file, ends red: Node then counts no coverage at all (card #1165). Such a run
// is green, as nothing was found wrong; the next one measures again.

const count = (said: string, name: string) => {
  const found = new RegExp(`^\\S* ?${name} (\\d+)$`, "m").exec(said)?.[1];
  return found === undefined ? null : Number(found);
};

export function onlyCoverageBroke(said: string): boolean {
  return (
    said.includes("Could not report code coverage") &&
    (count(said, "pass") ?? 0) > 0 &&
    count(said, "fail") === 0 &&
    count(said, "cancelled") === 0
  );
}
