# A card paused while fixing red tests now carries on with the tests, not at Build

I made it happen in the running product first, as you asked. A card's build went through, its quick check was red, and Claude's usage limit hit while Bolt was fixing it. After **Carry on now**, Build ran again:

![Before: after the pause, card #922 is at Build again](issue-1445-before.png)

The cause was the one Doodle read: Kobble looked for "Fix the quick check" only among the main steps, found nothing, and started over.

With the fix, the same trial on a new card goes on at the quick check. Attempt 1 built the card. Attempt 2 has no Build:

![After: attempt 2 runs Quick check and then Mimic, without Build](issue-1445-after.png)

**What is different**
- A card stopped while Bolt fixes a red check runs that check again. If it is still red, Bolt gets a fresh report, with three rounds anew.
- **Also fixed, beyond the plan:** your own **Pause** followed by **Resume** ran Build again too, by another route. Resume now goes on where the card was paused. If you write something other than Resume on a paused card, Build still runs and reads it.
- "Resolve conflicts" still leads to Build, as before.

**Tried**
- [x] Usage limit while fixing, in the running product: after the pause, Build did not run again.
- [x] Usage limit while fixing, red check after the pause: Bolt gets the fixing task again (test).
- [x] Green check after the pause goes straight on to Mimic (running product and test).
- [x] A question asked while fixing: the answer goes on at the check (test).
- [x] Owner's Pause while fixing, then Resume (test; failed before the fix).
- [ ] Not tried in the running product: the Pause button path, a question while fixing, and "Fix the checks" (All tests).

**How it was tried**
In the demo project, with the real Claude for Build. The usage limit was pretended by the demo's own stand-in, and the red check was a small script I put into the card's copy. Cards #921 to #923 are left over in the demo project, and #48 and #49 were moved to Backlog there.

**Not sure about**
A Pause pressed at "Sync with main", on a card that had already skipped Build once, would still run Build again. I left it, because skipping Build there could miss a change.
