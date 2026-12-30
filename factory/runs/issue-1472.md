# Stop and Pause now end the wait for Claude at once

Before, Stop could only end a session with Claude. Between two tries there is none, so the run waited out 30 s, 2 min or 5 min, and Merge and Ask for a change stayed locked. Now the run ends within a few seconds, and no new try starts. Nothing changes on the screen.

![Before: 8 seconds after Stop, still "Mimic is trying" with Merge locked](issue-1472-before.png)

![After: the run has ended, and Merge, Run the checks and Ask for a change are free](issue-1472-after.png)

The first picture is from an earlier check, which made it happen in the demo before the fix, as you asked. The Stop test also failed before the fix.

Everything below was tried in a demo, with a pretend "Claude cannot be reached" standing in for Claude.

- [x] Run the checks: Stop during the wait ends the run
  Tried in the first 30-second wait and in the 2-minute wait. The second time the line was gone 3 seconds after Stop. Merge and Ask for a change were enabled, and no new try started. A double press did no harm.

- [x] Pause on a card being built, during the wait
  Pressed during the 5-minute wait (and again on a second card). The card was held at once as "Paused, as you asked", not as waiting for Claude.

  ![The paused card, with Resume and Back to To do](issue-1472-paused.png)

  The open panel kept showing "Pause" until I reloaded the page. This change does not touch the page, so it has its own card: #1522.

- [x] Stop on a merge while Bolt waits to settle a clash
  Pressed in the 2-minute wait. The Stop button was gone after 4 seconds and Merge was offered again.

- [ ] Stop while a session with Claude is running
  Not tried this time, to spare your Claude usage; tests cover it. An earlier check saw that such a run sometimes took up to a minute more to close: #1518.

Stop on a Resolve was not clicked through; it uses the same wait as the merge.

This card is a bug.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
