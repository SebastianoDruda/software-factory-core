// How long something has lasted, in as few letters as it takes ("12 min",
// "3 h", "2 d"), in the page's language.

const UNITS = [
  ["day", 86_400_000],
  ["hour", 3_600_000],
  ["minute", 60_000],
] as const;

export function lasted(at: string, now: Date, language: string): string {
  const passed = Math.max(0, now.getTime() - Date.parse(at));
  const [unit, size] = UNITS.find(([, one]) => passed >= one) ?? UNITS[2];
  return new Intl.NumberFormat(language, {
    style: "unit",
    unit,
    unitDisplay: "short",
  }).format(Math.floor(passed / size));
}
