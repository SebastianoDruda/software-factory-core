import type { BoardWork } from "../src/extensions/factory/builder/board-work.ts";
import { WAIT_MS } from "./waiting.ts";

// Waits until `done` holds. The limit is a time and a generous one: these
// waits run real git, and with other copies testing at the same time a step
// that takes a second alone can take twenty. It is the tests' one limit
// (waiting.ts), so a wait that never ends says what it waited for.
export async function until(
  done: () => boolean | Promise<boolean>,
  what: string,
) {
  const end = performance.now() + WAIT_MS;
  while (performance.now() < end) {
    await new Promise((again) => setTimeout(again, 25));
    if (await done()) return;
  }
  // The first words say it ran out of time (checks/test-marks.ts).
  throw new Error(`Timed out waiting: ${what}`);
}

export async function settled(work: BoardWork) {
  const idle = () => {
    const view = work.view();
    return (
      !view.builder.working &&
      view.coach.working === null &&
      !work.merges.working()
    );
  };
  await until(async () => {
    if (!idle()) return false;
    // Reading the board may wake a merge that waited, so it is asked again.
    await work.refresh();
    return idle();
  }, "The work did not settle.");
}
