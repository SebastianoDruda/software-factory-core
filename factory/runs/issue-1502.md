# The sidebar shows Sieve at work for as long as Signals says it is sorting

Before, the sidebar could say "All resting" at the start and end of a sort, while Signals still said "Sieve is sorting". Now the two agreed every time I looked. I tried it on the built page, with the real Claude on the demo project.

At the start, while the note is still being read ("0 of 1"):

![Signals says Sieve is sorting 0 of 1, and the sidebar says 1 at work](issue-1502-start.png)

At the end, with everything placed ("1 of 1"):

![Signals says 1 of 1, and the sidebar still says 1 at work](issue-1502-end.png)

- [x] Adding a short note: the sidebar shows Sieve at work from start to end

  I pasted a note with a typo and pressed "Let Sieve read" twice. The sidebar said "1 at work" without a break from "0 of 1" to "1 of 1" (about 33 seconds). It changed to "All resting" at the same moment Signals said "Last sorted at …".

- [x] Sorting the 7 made-up signals with Start now

  "1 at work" without a break from "0 of 7" to "7 of 7" (about 56 seconds), then "All resting".

- [x] The kobolds' panel says "Sorting signals" with nothing left to count

  ![Sieve is awake in the panel and says Sorting signals](issue-1502-panel.png)

- [x] Reloading in the middle of a sort, and German in a narrow window

  After a reload the sidebar still said "1 at work". In German it said "1 bei der Arbeit" while Signals said "Sieve sortiert".

- [x] Stopping a sort puts Sieve back to rest

  After Stop the sidebar said "All resting", and Signals showed "2 new signals, Sieve waits for you".

Trying out a bug was not run here. Its tests pass, along with the new one for what Signals reports to the sidebar.

A separate problem that Build noticed, Doodle planning while the sidebar says "All resting", is left to #1547.

In the demo project I added two short made-up notes and stopped the second sort.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
