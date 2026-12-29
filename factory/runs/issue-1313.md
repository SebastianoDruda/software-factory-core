# A test run that did not pass now says so in its last line

I saw the problem first, as asked. A test that passed but left a program running: run as one file, the run **counted as passed** (exit 0, "fail 0"). Run as two files, it failed, but with no closing word.

**What is different now**
- Programs left running always fail the run.
- A run that did not pass ends with one line, one of these:
  - `This test run did NOT pass: an error was not a part of any test. Programs were left running (listed above).`
  - `This test run did NOT pass: tests failed (see above).`
  - `This test run did NOT pass: too little of the code is tested.`
  - `This test run did NOT pass: see the error above.`
- A run that passes looks as before.

**What turned out differently from the plan**
- With several files, the counts did show one failure for the leftover program. Only the one-file run counted as passed.
- The rule that turns a run green when only the coverage report broke did not do so with leftovers in several files, because that failure was counted. It is guarded anyway.
- Node also writes its counts to a small file, which the run reads. In the full run the coverage table can push the counts out of the part of the output the script keeps.
- In Kobble's whole check (`verify:all`), the line closes the tests' part; that check then still adds its own "Failed: …" line.

**Checked** (new test `test-verdict.test.ts`, real runs of both run scripts)
- [x] Leftover program, one file: the run fails and the last line says why
- [x] Leftover program plus a failed test, one file and several: fails, and the factory does not pass it by running the failed file again alone
- [x] Failed test: the last line says tests failed
- [x] Clean run: passes with no extra line
- [x] Full run with too little code tested: says so
- [x] Full run with a broken coverage report: green as before when nothing else is wrong, still failed with a leftover program
- [ ] Windows and macOS: not run (the leftover check is off on Windows)

If somebody passes a test reporter of their own (`--test-reporter`), the run still fails as it should, but the last line can only say "see the error above" unless programs were left running.

Nothing for a company to do: only Kobble's own test scripts changed.
