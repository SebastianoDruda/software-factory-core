# A ticket you take back stays on Signals

Taking a bug back from Bolt could make it disappear from Signals for good. It now stays. The cause was the one suspected: Signals went by an old reading of the board that still said **To do**, and counted the ticket as fixed. It now asks the card where it is before counting it as fixed.

**Before the fix**, after taking it back and reloading, the misspelled-button ticket was gone:

![Signals after taking a ticket back, without the ticket](issue-1372-before.png)

**With the fix**, under the same conditions, the ticket is back under "Planned, waiting for you":

![Signals after taking a ticket back, with the ticket on it](issue-1372-after.png)

- [x] Reproduced in the running product before fixing: sent a bug to Bolt, waited until the board had been read with the card in To do, took it back with a double click, reloaded twice. The card was in Backlog and its signal said `fixed`.
- [x] The same steps with the fix: the ticket stays and its signal stays new.
- [x] A test: the reading says To do and the card is in Backlog or in no column, so the signal stays new. It failed before the fix.
- [x] A card that cannot be asked is left for the next check, and a card really in To do is still marked fixed (both in the same test).
- [x] The existing Backlog tests and the near checks pass.
- [ ] Not tried on a GitHub board. The test imitates it.

**Good to know**

- The double click was not the cause. It depends on whether the board was re-read while the card was in To do, which happens every 5 minutes. That is why your later take-backs were fine.
- A ticket that already vanished this way does **not** come back by itself. The records can't tell it apart from one that is rightly fixed.
- The check before marking a signal dismissed now asks the same way, so it also sees the card's current state.
- Tried in the demo project with the real Claude: I made three bug cards there (#921, #926, #927) and had Sieve sort and Doodle plan them in three rounds. Bolt stayed off.
