# Stop now ends Run the checks while Claude cannot be reached

Before, Stop could only end a session with Claude. Between two tries there is none, so the run waited out 30 s, 2 min or 5 min. Stop and Pause now end that wait too, and no new try starts. What was seen is kept, no pause note is written, and Merge and Ask for a change unlock. Nothing changes on the screen.

![Before: 8 seconds after Stop, still "Mimic is trying" with Merge locked](issue-1472-before.png)

![After: the run has ended, and Merge, Run the checks and Ask for a change are free](issue-1472-after.png)

- [x] It happened in the running product before the fix
  The demo, card #921, `demo:case -- no-internet`. Stop pressed in the first wait: the wait ran out, a new try started and was ended at once, and the run closed about 80 s after Stop.
- [x] Stop during the 2-minute wait ends the run
  Same demo after the fix: "Mimic is trying" was gone 5 s after Stop, and Merge and Ask for a change were enabled.
- [x] Stop during the wait, and before it, ends it at once; Pause holds the card as "Paused"
  Tests with a pretend Claude. The Stop test in `open-lines.test.ts` failed before the fix (still running after 90 s).
- [~] Pause on a card being built, and Stop on a merge or a Resolve
  They use the same wait. Pause is covered by a test; none of them was clicked through in the product.
- [~] Stop while a session with Claude is running
  Works as before, but the run sometimes took 35 to 60 s more to close after the session had ended, other times 2 s. I did not find the cause, so it has its own card: #1518.

The card was right about the cause. The demo used your Claude for a few short Run the checks tries on card #921, with a line I added to it so there was something open. The pretended outage is ended.
