# Tests run where they find something, on the cores that are free

**To decide:** may a full run fill the whole computer? The plan said some cores always stay free. As built, none are kept back.

- **Leave it (my suggestion for now):** runs are as fast as measured. While one runs, the computer is very busy.
- **Keep 2 of 12 free:** closer to the plan. One card alone should be about as fast (9 at once was, in Build's timings). Several cards side by side would likely be slower. It is a one-line change, not measured with 10.

## What is different

- **While building, Bolt runs only the tests near its change** (`software-factory verify --near`), with types and lint. All tests come right after.
- With a reason to run everything, `software-factory verify --long` runs all checks without the 10-minute limit.
- **A full run alone takes about half the time.** Test files run as many at once as the computer has cores (12 here, before 4), shared between everything that tests on it.
- **Before a merge, all tests still run.** A smaller run was played over 28 recorded merges and saved nothing (decision 1163). The plan allowed for this.
- One test that failed only on a busy computer now takes the quickest of five readings.

Nothing changes on Kobble's page, so there are no pictures. For a company there is nothing to do.

## What I found and fixed

- **The near tests missed some.** Changing the file that picks them did not pick its own tests, because it is passed on through a file that also has code. Fixed, with a test.
- **The docs said most cores stay free.** In a full run with other work going on, the 12 cores were 95% busy (median; about 35–75% just before) and the load was about 29. Free memory fell to 3.8 GB at the lowest. The wording is corrected.

## Since the latest main came in

The newer work from main fits with this card. The tests where the two meet pass together (25 of 25), and `verify --near` is still green on this branch (16 test files, types and lint). I did not repeat the full run or the measurements.

## Checks

- [x] `verify --near` picks and runs the tests near a change
      On this branch: 16 test files with types and lint, all green. On a made-up small project: a broken change went red, and a mistyped test name is said plainly.
- [x] `verify --long` gives the result, red or green, also when the first call was cut off
      Tried on the made-up project.
- [x] All tests pass in one full run
      Before the latest main: 2957 tests, 0 failed, 6 skipped, 527 s while other work was going on.
- [x] All tests alone take about half the time
      Build measured 880–1086 s before and 475 s after. My 527 s fits that. I did not time the old way.
- [x] A project with one plain `verify` command works as before
- [ ] Three runs side by side are no slower
      Not proven. Build measured about 1685 s before and 2145 s after, on a much busier computer the second time.
- [ ] Ten full runs in a row, alone and beside two others
      Build had 8 green ones and I had 1, not ten in a row.
- [ ] Bolt builds three small cards with the real AI without running all tests
      Not tried (left for later). The next real cards will show it on their Live tab.
- [ ] The same three past cards before and after: whole time, each step, how often all tests ran
      Not measured (left for later). Compare the next cards with 27 Dec: Build median 31 min, All tests 9 min, 2.3 runs a card.

## Worth knowing

- Only copies that have this change share cores. Until then, other running cards take their 4 as before.
- "Near" is a guess by imports. It can miss tests further away; All tests catches those.
- If `verify --long` is started and its result never read, the next call shows that older result. All tests still runs afterwards.
- The team could add an example settings file for `packages/dashboard/.env` and `packages/server/.env`.
