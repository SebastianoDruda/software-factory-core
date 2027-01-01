// Where the Factory page reads its board: a new address reads it again, and
// the last board stays while the next comes in.

import type { WorkView } from "@/api/schemas/work";

export const BOARD_PATH = "/api/kobble/factory?";

// The end of a long problem is kept: an address has only so much room.
const PROBLEM_ROOM = 500;

// A new one after each board reading, and for what the stream tells without
// one: a reading that was refused or failed, the cards being worked on, the
// hold for a new Kobble, each step of a merge, a card that starts or stops
// asking, and a sign that changes. A card's single steps stay out: they would
// read the board too often.
export function boardAddress(work: WorkView | null | undefined): string {
  const parts = new URLSearchParams({ read: work?.read ?? "" });
  const told = {
    problem: work?.problem?.slice(-PROBLEM_ROOM),
    working: workedOn(work),
    hold: held(work),
    merging: merges(work),
    asking: (work?.asking ?? []).map((one) => String(one.number)).join(","),
    signs: signs(work),
  };
  for (const [name, value] of Object.entries(told))
    if (value) parts.set(name, value);
  return BOARD_PATH + parts.toString();
}

function signs(work: WorkView | null | undefined): string {
  return (work?.cards ?? [])
    .flatMap(({ number, sign }) =>
      sign ? [`${String(number)}.${sign.state}`] : [],
    )
    .join(",");
}

function workedOn(work: WorkView | null | undefined): string {
  const { working, also = [] } = work?.builder ?? {};
  return [...(working ? [working] : []), ...also]
    .map((one) => String(one.number))
    .join(",");
}

function held(work: WorkView | null | undefined): string {
  const hold = work?.builder.hold;
  return hold ? `${hold.waitsFor.join(",")};${hold.next.join(",")}` : "";
}

function merges(work: WorkView | null | undefined): string {
  return (work?.cards ?? [])
    .flatMap(({ number, merging }) =>
      merging
        ? [
            [
              number,
              merging.phase,
              merging.files,
              merging.after,
              merging.resolve,
            ]
              .map((part) => String(part ?? ""))
              .join("."),
          ]
        : [],
    )
    .join(",");
}
