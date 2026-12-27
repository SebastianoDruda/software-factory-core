// An error of Kobble itself as a signal (own-errors.ts gives it cleaned):
// the same one comes in once and counts up, wherever its signal went. One
// that happens again in a version that has its repair is a new signal and
// says so.

import type { KobbleSignal, KobbleStore } from "@software-factory/core";

import type { CaughtError, SignalsPlug } from "../../plugs/signals.ts";
import { atLeast } from "./recurring.ts";
import { releaseOf } from "./sieve-history.ts";

// New error signals in an hour, at most: an error whose words change each
// time must not fill the page.
const MOST_NEW = 10;
const HOUR = 60 * 60 * 1000;

type Options = {
  project: string;
  store: () => KobbleStore;
  report: SignalsPlug["report"];
};

export function caughtOf({
  project,
  store,
  report,
}: Options): NonNullable<SignalsPlug["caught"]> {
  let made: number[] = [];
  // One after the other, so the same error twice at once is still one.
  let before: Promise<unknown> = Promise.resolve();

  // The release that has the repair of the card its signal went to, when
  // the error is seen in that release or a later one.
  async function repaired(
    signal: KobbleSignal,
    version: string,
  ): Promise<{ card: number; release: string } | null> {
    const card = signal.status === "fixed" && /^#(\d+)$/.exec(signal.to ?? "");
    if (!card) return null;
    const number = Number(card[1]);
    const release = await releaseOf(project, number);
    return release && atLeast(version, release)
      ? { card: number, release }
      : null;
  }

  async function keep(error: CaughtError): Promise<boolean> {
    const last = store()
      .all("signals")
      .findLast((one) => one.caught?.key === error.key);
    const back = last ? await repaired(last, error.version) : null;
    const now = new Date();
    if (last?.caught && !back) {
      // Read again: it may have been handled while git was asked.
      const signal = store().get("signals", last.id) ?? last;
      store().put("signals", {
        ...signal,
        version: error.version,
        caught: {
          key: error.key,
          times: (signal.caught?.times ?? 0) + error.times,
          last: now.toISOString(),
        },
      });
      return true;
    }
    made = made.filter((at) => now.getTime() - at < HOUR);
    if (made.length >= MOST_NEW) return false;
    made.push(now.getTime());
    report([newSignal(error, back, now.toISOString())]);
    return true;
  }

  return (error) => {
    const kept = before.then(() => keep(error));
    before = kept.catch(() => undefined);
    return kept;
  };
}

function newSignal(
  error: CaughtError,
  back: { card: number; release: string } | null,
  at: string,
): Parameters<SignalsPlug["report"]>[0][number] {
  const where = error.page ? `, on the ${error.page} page` : "";
  const words = [
    error.title,
    ...(back
      ? [
          `It came back after the fix of #${String(back.card)}, which is in ${back.release}.`,
        ]
      : []),
    `\`${error.error}\``,
    `Kobble ${error.version}${where}.`,
  ];
  return {
    type: "bug",
    source: "errors",
    sourceId: null,
    customer: null,
    persona: null,
    at,
    title: error.title,
    text: words.join("\n\n"),
    version: error.version,
    caught: { key: error.key, times: error.times, last: at },
    status: "new",
    to: null,
  };
}
