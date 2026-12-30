# The test that failed by chance no longer races the program's start

Only tests changed; Kobble itself behaves as before. The test gave a pretend program 2 seconds to start and print a line, and a busy computer could use all of that up.

**You asked to see it happen first.** I made the old test fail on the card's line ("still warming up" missing), with 90 busy loops crowding one processor core. It failed in 2 of 3 runs. This happened in a test run that uses the real launcher, not on a Kobble screen, because the fault is the test's own time limit.

- [x] The card's test passes under the load that broke the old one
  Five of five runs at 90 busy loops, and three of three at 48.
- [x] The second timeout test ("port open") had the same race and is fixed
  The old version failed in 3 of 3 runs at 90 busy loops. The new one passed all the runs above.
- [x] The third changed test file, `copy-start-again.test.ts`, passes under heavy load
  Three of three runs at 90 busy loops. It only got more time (5 seconds instead of 2), so a slow enough computer could still make it fail. I did not try its old version.
- [x] The quick checks pass (19 tests)
- [!] Not part of this card: another test in the same file still fails on a very busy computer
  "An extra port held from another folder" failed in every loaded run, before and after this change. It has a different cause and already has its own card, #1537.

**Different from the plan:** the plan only raised the limit from 2 to 5 seconds. The two launcher tests instead hold the launcher's clock still until the pretend program has printed its line, then move it past the limit. A slow start can no longer use up the limit.
