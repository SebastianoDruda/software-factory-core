# A Backlog issue handed to Bolt no longer gets a second card

**What is different:** when a signal is a Backlog issue, sending it to the builder (Sprocket, or the Signals Fix route) moves that issue itself to To do, labelled a bug if the signal is one. With several signals, the oldest issue moves and the other issues are closed into it. An issue only Kobble can fix stays in Backlog with the reason on it.

An exploration made from such a signal now remembers the issue, so handing it off later fills that issue in.

The cause was as the plan said. Nothing differs from the plan.

![Sprocket hands S-0007 to Bolt: #50 is in To do](issue-1325-handed-off.png)

![To do holds the issues #50 and #51 themselves](issue-1325-to-do.png)

Tried in the demo, with the real AI for Sprocket and the Kobble check:

- [x] Asking Sprocket to send S-0007 moves issue #50 to To do, with no new card
- [x] The Fix route moves issue #51 to To do, with no new card (called from the page; no button uses this route)

Covered by the new tests (`packages/server/test/backlog-fix.test.ts`), not tried in the demo:

- [~] A bug is labelled a bug before the move
- [~] Several signals: the oldest issue moves, the other is closed into it
- [~] A held issue stays in Backlog, with no new card
- [~] An exploration of a Backlog signal hands off onto its own issue

Left as it was: a signal with a ticket Sieve made can likely still get a second card through Sprocket or Fix (read in the code, not tried). It has its own card.

In the demo I switched **Sort and plan** off on Signals, so Sieve would not sort while I tried this.
