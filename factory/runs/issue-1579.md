# The test about a part already running elsewhere no longer gives up on a busy computer

Only tests changed. The launcher behaves as before, and Kobble's pages and products look and work the same.

**You asked to see it happen first. It did**, before any change, with the real launcher, real programs and the real `lsof` on this computer while it was very busy (load about 75, 10 cores). It failed 2 times in 5, in the test run, not in Kobble's page:
- once because the launcher needed more than 5 seconds to show the part as running (line 184),
- once because one slow answer made the last part show as not running (line 192).

Before that, about 70 runs on a less busy computer all passed. With a stand-in `lsof` that waits 3 seconds, it failed every time it was tried (once, at line 184).

**What changed:** the launcher's tests now wait up to 90 seconds instead of 5 (and instead of 20 tries at the end), and go on as soon as the thing has happened. The test also waits until the part shows as running before it asks to start it.

- [x] With the slow `lsof` stand-in the test fails before the change and passes after it
- [x] On the busy computer it passed 26 times in a row after the change
- [x] All three things are still checked: shown as running, not started twice, not stopped
- [x] Lint, types, format and the launcher's tests in that file pass
- [~] All tests together were not run to the end here: the run hit the 10-minute limit (this test had passed in it, still without the change). The factory runs them before the merge.

**Unsure about:** the slowest passing runs took 93 seconds for the whole test, with the test deliberately held back on the slow processor cores. The full run stops a test at 120 seconds, so a computer busier still could hit that limit instead.
