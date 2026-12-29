import assert from "node:assert/strict";
import { test } from "node:test";

import { SketchSuspects } from "../src/extensions/explorations/board/sketch-suspects.ts";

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
