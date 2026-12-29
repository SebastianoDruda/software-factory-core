# A signal on a ticket now sends the ticket, never a second card

**Fix**, **Explore** and Sprocket on one signal use Sieve's ticket for it. All signals on that ticket go along.

A first try found false messages when Sieve had already found an open card about the same thing. I pressed those again: Fix and Sprocket now say "added to" that card, and Sprocket names the other signals that went along.

![Fix on a signal with its own ticket: #922 itself goes to To do](issue-1430-after.png)

![Fix on a signal whose open card #8 is in progress](issue-1430-toast.png)

![Sprocket: added to #56, which stays where it is, with S-0005](issue-1430-sprocket.png)

- [x] Fix on a signal with a ticket moves the ticket to To do and makes no card
- [x] Sprocket's "send to the builder" uses the ticket too, and says where it went
  - Pressed with the real AI on a ticket with an open card. On a ticket without one, it was seen before the message correction.
- [x] One of several signals on a ticket takes them all along, and Sprocket says which
  - S-0007 took S-0005 with it.
- [x] When an open card is about the same thing, the person is told the truth
  - #56 stayed in Backlog, #8 stayed in progress. Fix pressed twice quickly added the signal to #8 once.
- [x] Explore on a signal with a ticket makes no second card at hand-off
  - Seen in the first try, on code unchanged since: the exploration was tied to the ticket, and sending it to be built filled that ticket in.
- [x] Refused while the board does not answer; Kobble-only problems stay in Backlog; signals without a ticket make one card
  - Not pressed in the app: the tests on a pretend board pass.

**Left as it is:**
- A card in Backlog that signals are added to stays there until somebody moves it, as with the ticket's own button.
- **Fix** on something only Kobble can fix still says "in the factory's To do" although it waits in Backlog: new card #1478.
- "Add to" an existing exploration leaves the ticket in Backlog: card #1473.

Tried in the demo project, with its made-up board and the real AI. There I ran Sieve once, switched "Sort and plan" off and left the builder off.

There is nothing a company has to do.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
