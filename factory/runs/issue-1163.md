# Tests run where they find something, on the cores that are free

## What is different

- **While building, Bolt runs only the tests near its change** (`software-factory verify --near`) with types and lint. All tests come right after. The agents that mend red tests or settle a clash do the same.
- With a reason to run everything, `software-factory verify --long` runs all checks without the 10-minute limit.
- **A full run alone takes about half the time.** Test files now run as many at once as the computer has cores (12 here, before 4), shared between everything that tests on it.
- **Before a merge, all tests still run.** The smaller run was played over the 28 recorded runs and saved nothing: every one would have been a full run anyway. The plan allowed for this; decision 1163 says why. So no card says "The tests main can have broken", and there is no new setting or run on main.
- A test file now waits for free test ports instead of failing. With three runs side by side, about 280 files each failed for lack of them, with the old setup too.
- One test that failed only on a busy computer (the explorations list's speed) now takes the quickest of five readings.

For a company there is nothing to do.

## Measured on this computer (full test run)

Other cards were being built at the same time, so the times scatter.

| | Before (4 at once) | After |
|---|---|---|
| Alone | 880 s, 1086 s | 454–586 s with 9 at once; 475 s with the final 12 |
| Three side by side | about 1685 s, load 30 | about 2145 s, load 40 |

- **Three side by side is not proven either way.** Each run now gets 4 files at once, as before, but the computer was much busier during the later measurement.
- 18 at once was no faster (592 s), so it stops at the number of cores.
- Both ways ran the same 2943 tests: none is dropped or skipped by this card.

## Checks

- [x] Tests near the change, types and lint pass (`verify --near`: 112 tests)
- [x] All tests pass in full runs, alone and three side by side
- [x] All tests alone take about half the time
- [x] A project with one plain `verify` command works as before (covered by tests)
- [ ] Ten full runs in a row, alone and beside two others
      There were 8 green full runs since the port fix (2 alone, 6 side by side), 4 of them with the final number. Not ten in a row.
- [ ] Bolt builds three small cards with the real AI without running all tests
      Not tried. The demo has no tests to run, its command is an old version (card #1200), and adding tests needed a push into the demo's git that the permission rules refused. The next three real cards will show it on their Live tab.
- [ ] The same three past cards, before and after: whole time, each step, how often all tests ran
      Not measured; only the test runs were. Compare the next cards with the 27 Dec figures (Build median 31 min, All tests 9 min, 2.3 runs a card).

## What I am unsure about

- **How much stays free for you.** A test file mostly waits and uses about a third of a core, which is why there are as many as cores. A project with heavier tests would leave less free. Memory is still kept back.
- **Only copies with this change share cores.** Until then, other running cards take their 4 as before.
- Vitest is only told its part when its check starts; it is not adjusted while running.
- Once in an early run a whole test file failed because Node itself crashed (a known fault here, not from this change).
- How long each step took and why a run was full will go into the log once #1160 is there.

Also: the two products' settings files (`packages/dashboard/.env`, `packages/server/.env`) have no example file; adding one would help copies.
