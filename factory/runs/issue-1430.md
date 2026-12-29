# A signal on a ticket sends the ticket, and says truly where it went

Fix, Explore and Sprocket on one signal use Sieve's ticket for it, and no second card is made.

**Put right after the first try:** when Sieve found an open card about the same thing, Fix and Sprocket claimed that card was in To do, and Sprocket did not know that other signals went along. Now both say the signals were **added to** that card, which stays where it is, and Sprocket names the others.

![Sprocket: added to #56, which stays where it is, with S-0005](issue-1430-sprocket.png)

![Fix on a signal whose open card #8 is in progress: "Added to #8"](issue-1430-toast.png)

![Fix on a signal with its own ticket: #923 goes to To do](issue-1430-after.png)

- [x] Fix on a signal with a ticket moves the ticket to To do and makes no card
- [x] Sprocket's "send to the builder" does the same and shows where it went
  - Own ticket: tried before this correction. Open card: pressed again now with the real AI, and #56 stayed in Backlog.
- [x] One of several signals on a ticket takes them all along, and Sprocket says which
  - S-0007 took S-0005 with it.
- [x] When Sieve found an open card about the same thing, the person is told the truth
  - Sprocket (#56, in Backlog) and Fix (#8, in progress), both pressed.
- [x] Explore on a signal with a ticket makes no second card at hand-off
- [x] Refused while the board does not answer; Kobble-only problems stay in Backlog; signals without a ticket make one card
  - Tests on a pretend board, not pressed in the app.

**Left as it is:**
- A card that stays with a backlog card added to it is built only when somebody moves it, as with the ticket's own button.
- Fix (not Sprocket) on something only Kobble can fix still says "in the factory's To do" although it waits in Backlog. It did so before this card for new cards too.
- "Add to" an existing exploration leaves the ticket in Backlog: card #1473.

**In the demo project:** restarting rebuilt it, so instead of running Sieve again I restored its two tickets from a copy of Sieve's record, each with a new card (#921, #922; both now closed into #56 and #8). The builder stayed off.

There is nothing a company has to do.
