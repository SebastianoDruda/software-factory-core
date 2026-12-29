# A signal on a ticket now sends the ticket

Fix, Explore and Sprocket on one signal now use Sieve's ticket for it, as the ticket's own buttons do. All signals on that ticket go along, and no second card is made.

**Seen before the fix, in the demo project:** Sieve put the Pay button signal on ticket #923 (Backlog). Fix on that signal made a new card #925 in To do, left #923 in Backlog, and the ticket vanished from Signals.

**Cause:** as Doodle read it. Sending one signal never looked at Sieve's tickets.

![After the fix: To do holds the ticket #923 itself, and no new card for it](issue-1430-after.png)

![Sprocket hands the same signal off: #923 is in To do](issue-1430-sprocket.png)

- [x] Fix on a signal with a ticket moves the ticket to To do and makes no card
- [x] Sprocket's "send to the builder" does the same and shows the ticket's number
  - Both pressed for real in the demo, with the real AI.
- [x] One of several signals on a ticket takes them all along, listed once under Done
- [x] A ticket not on the board yet, with the board not answering, is refused with why
- [x] A problem only Kobble can fix stays in Backlog, and Sprocket says so
- [x] Signals without a ticket still make one card; a handled one is refused as before
- [~] Explore on a signal with a ticket uses the ticket's Explore, so no second card at hand-off
  - Tested on a pretend board only, not pressed in the running app. "Add to X-…" still goes to that exploration.

The last five lines are tests on a pretend board (`send-ticket-signal.test.ts`). Before the fix, 8 of its 10 cases failed; the other 2 describe behaviour that was already right.

**Also different from before:** the ticket carries Sieve's note to To do, such as "Nobody has seen this one happen yet", just as with the ticket's own button.

**Left as it is:**
- Dismiss on one signal can still leave its ticket in Backlog (no second card), as the plan decided.
- "Add to" an exploration that already exists leaves the ticket in Backlog, also from the ticket's own button. Read in the code, not tried: new card #1473.

**In the demo project:** I ran Sieve once, switched "Sort and plan" off (still off), made card #925 by reproducing the fault (now in Backlog), and reset signal S-0004 twice to repeat the same start. #923 is in To do; the builder stayed off.

There is nothing a company has to do.
