# A test run that did not pass now says so in its last line

This changes only what Kobble's own test commands print and whether they pass. There is no screen to see.

**Before**, a test that passed but left a program running: the run **passed** (exit 0, "pass 1, fail 0"), with the complaint printed above the end.

**Now** the same run fails, and this is its last line:

```
  Error: The tests left programs running in their folders:
  807628 in /home/…/setup-806955-RgOXrC
      at …

This test run did NOT pass: an error was not a part of any test. Programs were left running (listed above).
```

I made small test files (passing, failing, too slow, broken, leaving a program behind) and ran them with `npm run test:file`, alone and in pairs.

- [x] A run with a program left running fails and says why last

  Works with one file and with several. With one file the counts above still say "fail 0"; the last line now settles it. As before, only programs running in a test's own throwaway project folder are noticed.

- [x] Leftover program plus a failed or too-slow test

  Fails, and the last line names the leftover program. The test for the factory's "run the failed file again alone" shows it does not wave this through.

- [x] A failed, too-slow or broken test file

  Last line: `This test run did NOT pass: tests failed (see above).`

- [x] A run that passes looks as before

  Exit 0, no extra line.

- [x] Too little code tested, and a broken coverage report

  Tried only through the new tests, which run the full run's script in a made-up repository: "too little of the code is tested" is said; a broken report alone is still green; with a leftover program it stays red. I did not run all of Kobble's tests myself.

- [x] Running with your own test reporter (`--test-reporter`)

  A leftover program still fails the run and is named. A failed test only gets `see the error above.`, not "tests failed".

- [ ] The whole check (`verify:all`)

  Not run by me. From its code, the line closes the tests' part, and the check then adds its own "Failed: …" line after it.

- [ ] Windows and macOS

  Not run; this computer is Linux. The check for leftover programs is off on Windows.

The related tests pass (18 of 18). Nothing for a company to do.
