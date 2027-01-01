# Kobble tells a switched-off computer apart from a real failure

When Kobble ends without writing why, the next start now notes what can still be known. If the computer has started since Kobble's last sign of life and no crash was seen, the log says **"The computer was switched off or restarted"** and no error goes into Signals. Every other unexplained end is still reported, now with what is known: how it crashed, or that the computer has not started again since, and whether the watching process was told to stop.

![A card's line after the computer was switched off](issue-1316-cut-off.png)

- [x] A switched-off computer is logged as that and reports nothing
  Tried with a made-up leftover "still running" file, older than the computer's last start, in the demo project: a restart of the server wrote the new log lines and cut off card #900 with the new words. The computer itself was not restarted.
- [x] Any other unexplained end is still reported, with what is known (tests, including a Kobble really killed with `kill -9`)
- [x] Kobble touches its file every minute, so the last sign of life is close to the real end (test with a pretend clock)
- [x] The watching process writes down when it is told to stop (test with a real Kobble)
- [x] The card's line is in English, Italian and German (Italian and German were not looked at on screen)
- [x] `docs/built/kobble-log.md` and `docs/features/signals/kobbles-errors.md` are updated

**Different from the plan**

- The log and the error report in Signals stay in English, like everything else in them. Only the card's line is translated.
- The log has one new field, `seen`: the last sign of life.

**Good to know**

- As agreed, a forced end followed by a restart of the computer, and a computer that crashed, count as switched off.
- On Windows, a shutdown with "fast startup" may not count as a new start of the computer. That end would then be reported as it is today.
- What ended Kobble on 29 December was **not** looked into. If it happens again, the report will say more.
- The demo project keeps the made-up cut-off on card #900.
