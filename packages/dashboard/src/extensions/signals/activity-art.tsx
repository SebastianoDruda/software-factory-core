// The small moving picture of each thing done by itself (motion.css): a slip
// sliding under Sieve's eyes, a window a cursor tries, a page Doodle writes, a
// sheet flying to Bolt. It moves only while somebody works.

import type { SortingView } from "@/api/schemas/signals";

// Waiting has no picture: nothing is happening.
type Doing = Exclude<
  NonNullable<SortingView["auto"]["now"]>["doing"],
  "waiting"
>;

export function ActivityArt({ doing }: Readonly<{ doing: Doing }>) {
  if (doing === "sorting")
    return (
      <span aria-hidden className="relative block h-11 w-9">
        <span className="absolute top-2 left-0 h-7 w-8 rounded-md border-[1.5px] border-blue bg-panel motion-safe:animate-slip-in">
          <span className="mx-1 mt-2 block h-[3px] rounded-full bg-blue/30" />
          <span className="mx-1 mt-1 block h-[3px] w-3 rounded-full bg-blue/30" />
        </span>
      </span>
    );
  if (doing === "trying")
    return (
      <span
        aria-hidden
        className="relative block h-9 w-11 rounded-md border-[1.5px] border-t-[7px] border-faint bg-panel"
      >
        <span className="absolute top-1 left-1.5 size-2 rounded-full bg-[#d13b4a] motion-safe:animate-poke" />
      </span>
    );
  if (doing === "planning")
    return (
      <span
        aria-hidden
        className="grid h-11 w-9 content-start gap-1 rounded-md border-[1.5px] border-[#e2a53a] bg-[#fff8ec] p-1.5 pt-2"
      >
        {[0, 1, 2].map((line) => (
          <span
            key={line}
            className="block h-[3px] origin-left rounded-full bg-[#e2a53a] motion-safe:animate-write"
            style={{ animationDelay: `${String(line * 0.35)}s` }}
          />
        ))}
      </span>
    );
  return (
    <span aria-hidden className="relative block h-9 w-9">
      <span className="absolute top-1 left-0 h-[18px] w-3.5 rounded-[3px] border-[1.5px] border-[#e2a53a] bg-[#fff8ec] motion-safe:animate-sheet-across" />
    </span>
  );
}
