# A signal on a ticket sends the ticket, but the message can be wrong

Fix, Explore and Sprocket on one signal now use Sieve's ticket for it, and no second card is made. **One thing has to go back:** when Sieve found an open card about the same thing, Kobble says that card "is in To do" although it is not.

## What goes wrong

In the demo, Sieve's ticket #924 (two signals) pointed to the older card #56, which was in Backlog. I asked Sprocket to send one of the two signals to the builder.

- Sprocket said **"#56 is in To do."** It is still in Backlog, so nobody will build it. The ticket was closed into it and both signals left Signals.
- Sprocket also said the second signal "is still waiting" and offered to send it too. It had already gone along.

![Sprocket says #56 is in To do and that S-0005 is still waiting](issue-1430-sprocket.png)

**Fix** does the same: it said "#8 is in the factory's To do" while #8 was in progress.

![The message after Fix names To do, but #8 is in progress](issue-1430-toast.png)

**What should happen:** both say that the signals were added to #56 (or #8), without claiming To do. Sprocket also says which other signals went along. Before this card, these two presses made a new card in To do, so the words were true.

## What works

![Fix on a signal with its own ticket: #923 goes to To do](issue-1430-after.png)

- [x] Fix on a signal with a ticket moves the ticket to To do and makes no card
  - Pressed twice quickly on the Pay button signal: #923 moved to To do, once.
- [!] Sprocket's "send to the builder" does the same and shows where it went
  - No second card. But it said "#56 is in To do" while #56 stayed in Backlog, as above.
- [x] One of several signals on a ticket takes them all along
  - S-0007 took S-0005 with it into #56. Sprocket did not know (see above).
- [!] When Sieve found an open card about the same thing, the person is told the truth
  - The signals are added to that card, as planned. The message wrongly says To do, after Fix and in Sprocket.
- [x] Explore on a signal with a ticket makes no second card at hand-off
  - Pressed for real: exploration X-7 was tied to ticket #922, and "Send it to be built" filled in #922. It waits in Backlog with a question from Doodle.
- [x] Refused while the board does not answer; Kobble-only problems stay in Backlog; signals without a ticket make one card
  - Not pressed in the app: the card's tests on a pretend board pass (14 of 14, with the older Backlog tests).

Tried in the demo project with its made-up board and the real AI. There I ran Sieve once, switched "Sort and plan" off, sent the signals above and left the builder off.
