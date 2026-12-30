# The test that failed by chance no longer races the program's start

The launcher itself was right and is unchanged. Only tests changed. The test gave a pretend program 2 seconds to start and print a line, and on a busy computer that was sometimes too short.

**Seen before fixing:** with the test unchanged, I crowded one processor core with 48 busy loops. It failed on the line that looks for "still warming up", because the program was stopped before it had printed anything. This was in the test run, using the product's launcher, not on a Kobble screen: the fault is in the test's time limit.

- [x] The card's test passes under the load that broke it (48 and 64 busy loops) and in ten runs at 24
- [x] The second timeout test ("port open") had the same race and is fixed the same way
  It failed under the same load before, and passed in the same runs after.
- [x] `copy-start-again.test.ts` had the same trap and has more room (5 seconds instead of 2)
  It failed at 120 busy loops before and passed at 120 after. It also passed ten runs at 16. This one can still fail on a slower start than that.
- [x] Near checks pass (19 tests)
- [!] Another test in the same file can still fail on a very busy computer: "an extra port held from another folder"
  It failed in 5 of 10 runs at 24 busy loops. It has a different cause (finding which folder holds a port has its own 2 second limit in the launcher), so it is now card #1537.

**Different from the plan:** the plan raised the limit from 2 to 5 seconds. In the two launcher tests I instead stop the clock the launcher reads until the pretend program has printed its line, then move it past the limit. A slow computer can no longer use up the limit first, and the first test takes about 0.6 instead of 2.3 seconds.
