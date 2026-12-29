import assert from "node:assert/strict";
import { test } from "node:test";

import { SketchSuspects } from "../src/extensions/explorations/board/sketch-suspects.ts";
import { silent } from "../src/extensions/explorations/board/sketch-watch.ts";

// Every card's frame runs in the same process of the browser, so one that
// never ends silences them all: each is then run alone, and only the one at
// fault is stopped.

function clock() {
  const waiting: (() => void)[] = [];
  const time = {
    now: 0,
    later: (run: () => void, ms: number) => {
      waiting.push(() => {
        time.now += ms;
        run();
      });
    },
    run() {
      for (let step = 0; step < 100 && waiting.length > 0; step += 1)
        waiting.shift()?.();
    },
  };
  return time;
}

// `starts`: whether it has been heard of since it was put back.
function card(
  suspects: SketchSuspects,
  name: string,
  loops = () => false,
  starts = () => !loops(),
) {
  const state = { held: false, stopped: false, focused: false };
  const leave = suspects.join({
    hold: (held) => {
      state.held = held;
    },
    started: () => !state.held && starts(),
    // Silent while it is run when its script never ends.
    alive: () => !state.held && !loops(),
    focused: () => state.focused,
    stop: () => {
      state.stopped = true;
      leave();
    },
  });
  return {
    name,
    state,
    silent() {
      suspects.silent();
    },
  };
}

test("a card alone on the board is stopped at once", () => {
  const time = clock();
  const suspects = new SketchSuspects(time.later);
  const loop = card(suspects, "loop", () => true);
  loop.silent();
  assert.equal(loop.state.stopped, true);
});

test("only the card at fault is stopped, the others run again", () => {
  const time = clock();
  const suspects = new SketchSuspects(time.later);
  const good = card(suspects, "good");
  const loop = card(suspects, "loop", () => true);
  const also = card(suspects, "also");
  good.silent();
  also.silent();
  time.run();
  assert.equal(loop.state.stopped, true);
  for (const one of [good, also]) {
    assert.equal(one.state.stopped, false, one.name);
    assert.equal(one.state.held, false, one.name);
  }
});

test("a loop that only starts when tapped is the card that was tapped", () => {
  const time = clock();
  const suspects = new SketchSuspects(time.later);
  const good = card(suspects, "good");
  const tapped = card(suspects, "tapped");
  tapped.state.focused = true;
  good.silent();
  time.run();
  assert.equal(tapped.state.stopped, true);
  assert.equal(good.state.stopped, false);
  assert.equal(good.state.held, false);
});

test("one that is slow to start is waited for, and all keep running", () => {
  const time = clock();
  const suspects = new SketchSuspects(time.later);
  let from: number | null = null;
  // Heard 7 seconds after it is put back to run alone.
  const up = () => {
    from ??= time.now;
    return time.now - from >= 7000;
  };
  const slow = card(suspects, "slow", () => !up(), up);
  const good = card(suspects, "good");
  slow.silent();
  time.run();
  assert.equal(slow.state.stopped, false);
  assert.equal(good.state.stopped, false);
});

test("one heard at once is judged as soon as before", () => {
  const time = clock();
  const suspects = new SketchSuspects(time.later);
  const one = card(suspects, "one");
  card(suspects, "two");
  one.silent();
  time.run();
  assert.equal(time.now, 300 + 1500 + 1500);
});

test("silence that no card explains stops none", () => {
  const time = clock();
  const suspects = new SketchSuspects(time.later);
  const one = card(suspects, "one");
  const two = card(suspects, "two");
  one.silent();
  time.run();
  assert.equal(one.state.stopped, false);
  assert.equal(two.state.stopped, false);
  assert.equal(one.state.held, false);
});

// The thread the frames share: they start one after the other, and while one
// is starting (or hangs) none is heard. Each is watched as on the board.

const TICK_MS = 500;

type Frame = {
  // How long its script takes, asked each time it is put on the page.
  cost: (run: number) => number;
  runs: number;
  from: number;
  up: number;
  hangs: boolean;
  held: boolean;
  stopped: boolean;
  focused: boolean;
  watch: { checked: number; since: number; heard: number };
  leave: () => void;
};

function thread() {
  let now = 0;
  let rounds = 0;
  const due: { at: number; run: () => void }[] = [];
  const queue: Frame[] = [];
  const frames: Frame[] = [];
  const suspects = new SketchSuspects((run, ms) => {
    due.push({ at: now + ms, run });
  });
  const line = () => {
    let free = 0;
    for (const one of queue) {
      one.up = Math.max(one.from, free) + one.cost(one.runs);
      free = one.up;
    }
  };
  const put = (one: Frame) => {
    one.runs += 1;
    one.from = now;
    one.watch = { checked: now, since: now, heard: 0 };
    queue.push(one);
    line();
  };
  const take = (one: Frame) => {
    const at = queue.indexOf(one);
    if (at >= 0) queue.splice(at, 1);
    line();
  };
  const blocked = () => queue.some((one) => one.hangs || now < one.up);

  function mount(cost: number | Frame["cost"]): Frame {
    const one: Frame = {
      cost: typeof cost === "number" ? () => cost : cost,
      runs: 0,
      from: 0,
      up: 0,
      hangs: false,
      held: false,
      stopped: false,
      focused: false,
      watch: { checked: 0, since: 0, heard: 0 },
      leave: () => {},
    };
    const leave = suspects.join({
      hold: (held) => {
        if (held && !one.held) take(one);
        if (!held && one.held) put(one);
        one.held = held;
        one.watch.heard = 0;
      },
      started: () => one.watch.heard > 0,
      alive: () => now - one.watch.heard < 1200,
      focused: () => one.focused,
      stop: () => {
        one.stopped = true;
        one.leave();
      },
    });
    one.leave = () => {
      take(one);
      frames.splice(frames.indexOf(one), 1);
      leave();
    };
    frames.push(one);
    put(one);
    return one;
  }

  const work = () => {
    for (const task of due.filter((each) => each.at <= now)) {
      due.splice(due.indexOf(task), 1);
      task.run();
    }
  };
  const beat = () => {
    if (blocked()) return;
    for (const one of frames)
      if (!one.held && now >= one.up) one.watch.heard = now;
  };
  // Each frame on the page is watched once a second, as on the board.
  const watch = (one: Frame) => {
    const { gone, since, heard } = silent({
      ...one.watch,
      now,
      hidden: false,
    });
    one.watch = { checked: now, since, heard };
    if (!gone) return;
    const before = frames.filter((each) => each.held).length;
    suspects.silent();
    if (before === 0 && frames.every((each) => each.held)) rounds += 1;
  };

  function run(ms: number) {
    for (const end = now + ms; now < end;) {
      now += TICK_MS;
      work();
      beat();
      if (now % 1000 !== 0) continue;
      for (const one of [...frames]) if (!one.held) watch(one);
    }
  }

  const running = () =>
    frames.every((one) => !one.held && now - one.watch.heard < 1200);

  return { mount, run, running, rounds: () => rounds };
}

test("cards too slow to start together all run after one round", () => {
  const board = thread();
  const all = [board.mount(7000), board.mount(7000), board.mount(0)];
  board.run(105_000);
  assert.equal(board.rounds(), 1);
  assert.equal(board.running(), true);
  assert.deepEqual(
    all.map((one) => one.stopped),
    [false, false, false],
  );
});

test("beside them, only the one that never ends is stopped", () => {
  const board = thread();
  const good = [board.mount(4000), board.mount(4000), board.mount(4000)];
  const loop = board.mount(Infinity);
  board.run(105_000);
  assert.equal(loop.stopped, true);
  assert.equal(board.rounds(), 1);
  assert.equal(board.running(), true);
  assert.deepEqual(
    good.map((one) => one.stopped),
    [false, false, false],
  );
});

test("one not heard in time when put back ends the round", () => {
  const board = thread();
  // The third time it is put on the page: after its turn alone.
  const late = board.mount((run) => (run === 3 ? 14_000 : 7000));
  const other = board.mount(7000);
  // Its own watching stops it being heard of: one more round, then all run.
  board.run(120_000);
  assert.equal(board.rounds(), 2);
  assert.equal(late.held, false);
  assert.equal(other.held, false);
  assert.equal(board.running(), true);
});

test("one taken off while they come back is skipped", () => {
  const board = thread();
  const first = board.mount(7000);
  const gone = board.mount(7000);
  const last = board.mount(7000);
  // The first is back and the second waits for it.
  while (first.runs < 3) board.run(TICK_MS);
  assert.equal(gone.held, true);
  gone.leave();
  board.run(60_000);
  assert.equal(gone.runs, 2);
  assert.equal(last.held, false);
  assert.equal(board.running(), true);
  assert.equal(board.rounds(), 1);
});

test("the one tapped is not blamed while another was still starting", () => {
  const board = thread();
  const tapped = board.mount(500);
  tapped.focused = true;
  board.mount(7000);
  board.mount(7000);
  board.run(60_000);
  assert.equal(board.rounds(), 1);
  assert.equal(tapped.stopped, false);
  assert.equal(board.running(), true);
});

test("one that hangs when tapped, after all started, is stopped", () => {
  const board = thread();
  const good = board.mount(0);
  const tapped = board.mount(0);
  board.run(3000);
  tapped.focused = true;
  tapped.hangs = true;
  // Run alone it loads fine: it hangs only when tapped again.
  board.run(7000);
  tapped.hangs = false;
  board.run(30_000);
  assert.equal(tapped.stopped, true);
  assert.equal(good.stopped, false);
});
