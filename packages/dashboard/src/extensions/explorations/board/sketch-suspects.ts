// Every card's frame runs in one process of the browser, apart from the page,
// so one whose script never ends silences all of them. Then all are taken
// away (which ends that process) and each is run alone for a moment: the one
// that stays silent is at fault and is stopped, the others run again. One
// that only loops when tapped answers on its own: it is the one with the
// focus. They come back one by one, since slow ones starting together would
// be silent too long again.

import { START_MS } from "./sketch-watch.ts";

export type Suspect = {
  // Takes its frame away (true) or puts it back (false).
  hold: (held: boolean) => void;
  // Whether its frame has been heard of at all since it was put back.
  started: () => boolean;
  // Whether its frame has been heard of lately.
  alive: () => boolean;
  focused: () => boolean;
  // It is at fault.
  stop: () => void;
};

// How long a frame runs alone before it is judged (one not heard of yet gets
// until START_MS, asked again every STEP_MS), and how long the page waits once
// all are taken away. Coming back, each and then all get START_MS to be heard.
const ALONE_MS = 1500;
const STEP_MS = 500;
const GAP_MS = 300;

type Later = (run: () => void, ms: number) => void;

export class SketchSuspects {
  private readonly all = new Set<Suspect>();
  private finding = false;
  private readonly later: Later;

  constructor(
    later: Later = (run, ms) => {
      setTimeout(run, ms);
    },
  ) {
    this.later = later;
  }

  // Joins while its frame is on the page; the way to leave.
  join(one: Suspect): () => void {
    this.all.add(one);
    return () => {
      this.all.delete(one);
    };
  }

  // A frame went silent (while finding, the others do too).
  silent(): void {
    if (this.finding) return;
    const [first, ...others] = this.all;
    if (!first) return;
    if (others.length === 0) {
      first.stop();
      return;
    }
    this.finding = true;
    // While one was still starting, the silence may be its doing, not the
    // tapped one's.
    const tapped = [first, ...others].every((one) => one.started())
      ? [first, ...others].find((one) => one.focused())
      : undefined;
    for (const one of this.all) one.hold(true);
    this.later(() => {
      this.try([...this.all], false, tapped);
    }, GAP_MS);
  }

  // Each alone in turn; `found`: one was at fault already.
  private try(
    waiting: Suspect[],
    found: boolean,
    tapped: Suspect | undefined,
  ): void {
    const [one, ...rest] = waiting;
    if (!one) {
      // None failed on loading: the one tapped looped when it was.
      if (!found && tapped && this.all.has(tapped)) tapped.stop();
      this.putBack([...this.all]);
      return;
    }
    one.hold(false);
    this.judge(one, ALONE_MS, ALONE_MS, (fault) => {
      if (fault) one.stop();
      else one.hold(true);
      this.later(
        () => {
          this.try(rest, found || fault, tapped);
        },
        fault ? GAP_MS : 0,
      );
    });
  }

  // Each once the one before is heard. The round goes on until all are heard,
  // so one quiet while its neighbour starts sets off no new one.
  private putBack(waiting: Suspect[]): void {
    const [one, ...rest] = waiting.filter((each) => this.all.has(each));
    if (!one) {
      this.until(
        () => [...this.all].every((each) => each.alive()),
        () => {
          this.finding = false;
        },
      );
      return;
    }
    one.hold(false);
    this.until(
      () => !this.all.has(one) || one.started(),
      (inTime) => {
        if (inTime) this.putBack(rest);
        else {
          // The rest come back at once, and the normal watching goes on.
          for (const each of rest) if (this.all.has(each)) each.hold(false);
          this.finding = false;
        }
      },
    );
  }

  // Asks at once and then every STEP_MS, for START_MS at most.
  private until(
    done: () => boolean,
    then: (inTime: boolean) => void,
    waited = 0,
  ): void {
    const inTime = done();
    if (inTime || waited >= START_MS) then(inTime);
    else
      this.later(() => {
        this.until(done, then, waited + STEP_MS);
      }, STEP_MS);
  }

  // Whether the frame running alone is at fault, once it has had its time.
  private judge(
    one: Suspect,
    wait: number,
    waited: number,
    then: (fault: boolean) => void,
  ): void {
    this.later(() => {
      if (!one.started() && waited < START_MS)
        this.judge(one, STEP_MS, waited + STEP_MS, then);
      else then(!one.alive());
    }, wait);
  }
}

export const sketchSuspects = new SketchSuspects();
