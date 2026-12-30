# The sidebar shows Sieve at work for as long as Signals says it is sorting

The sidebar used to take "no signals left unsorted" to mean "not sorting". That is true while a note is still being read, and again once every signal is placed. It now also asks whether a sort is going on. With nothing left, the kobolds' panel says "Sorting signals". The cause was the one in the plan.

![The sidebar says 1 at work while Sieve still reads the note](issue-1502-reading.png)

- [x] A short note added and read by Sieve: "1 at work" without a break from "0 of 1" until Signals stopped saying it was sorting (about 30 seconds).
- [x] The 7 made-up signals sorted with Start now: "1 at work" without a break until "Last sorted at …".
- [x] The kobolds' panel, opened while the note was being read, shows Sieve awake with "Sorting signals".
- [x] Tests for the words, and one for what the Signals page reports to the sidebar. Near checks passed.

Both runs used the real Claude on the demo project.

**Found beside it:** Signals said "Doodle is planning the fix" while the sidebar said "All resting". The plan left this out, so it is now #1547.
