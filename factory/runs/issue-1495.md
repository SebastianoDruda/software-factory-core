# New tickets on Signals say what the problem is

A ticket's title is now the problem as somebody met it, and its text says what goes wrong, not what should be true instead. This applies to tickets Sieve writes once the change is released and installed. **The open tickets on your board are not reworded yet** (see the end).

![An opened ticket: the problem in neutral words, what is not known, and below it what the person said](issue-1495-ticket.png)

I pasted made-up messages into Signals in the demo shop and let the real Sieve and Doodle work on them.

- [x] Titles and texts say the problem: a bug, something slow, a wish and an open question

  All nine new tickets did. Two older demo cards, "A dark look for the shop" and "Show the pick-up points on a map", kept their words, as other people's issues should. Examples:
  - "Pressing Pay again while nothing seems to happen charges people twice"
  - "The pictures on the shop page take about fifteen seconds to appear on a phone"
  - "People who order for a neighbour have to carry the delivery over themselves"
  - "It is unclear whether a packed order is refunded after cancelling"

  ![The list of tickets as Sieve wrote them](issue-1495-list.png)

- [x] Nothing is added that wasn't reported, and nobody is named

  I saw no invented numbers or causes. The names I typed (Theo, Priya, Ana) are not in any ticket text, and each text says what is not known.

- [x] The grey line under each title is still Sieve's question or reason, not the ticket's text

  As before. The text and what people said show when you open the ticket.

- [x] A clear bug reaches Bolt with the rule it breaks

  I wrote a basket rule into the demo's docs and reported that the total only shows after Pay. Sieve called it clear. Doodle took **What should happen** from the rule, and the card said "What it breaks was agreed in: docs/features/basket.md". A double click on **Let Bolt fix it** made one card. I did not let Bolt build it, and the demo shop has no basket to fix.

- [~] Doodle asks when neither the problem nor what was agreed settles what should happen

  It did not ask for the slow pictures: it chose "within about three seconds" itself and marked it "I decided", although nothing written down names a time. You would see this before tapping **Let Bolt fix it**. Doodle's guide also tells it to decide obvious things itself, so it may do this again.

- [ ] The open tickets on your board are reworded
  <!-- software-factory:person -->

  Not done: a card's copy cannot write to your board. After the merge, for each ticket in the table below: open it on GitHub, set the proposed title (or your own), and rewrite its text to say what goes wrong. Leave any you or somebody else had edited, or that a card is being built from. #1188 is Done now, so it needs no change.

## The open tickets

| Ticket | Title today | Proposed |
| --- | --- | --- |
| #1122 | A run lists sessions that belong to another run | A run lists sessions of another run, or none, and a stopped step does not say why |
| #1173 | The test of Doodle's notes on a sketch gives the same answer everywhere | A test of Doodle's notes on a sketch fails on one computer, whatever change is being built |
| #1311 | All tests finish quickly enough not to hold up cards | A full run of all tests takes from 6 to more than 20 minutes and holds up cards |
| #1314 | Agent evals accept a right answer however it is phrased | An agent eval marks a right answer as failed when it is phrased in other terms |
| #1316 | Kobble sometimes ends without saying why | (unchanged) |
| #1379 | The quick check of a card's changes stays quick | The quick check of a card's changes took about 7 minutes of an 8-minute session |
| #1408 | The feature check's agent starts soon after its step, or the run says why not | A run stands still at the feature check without saying why |
| #1420 | Page builds during a card's check stay short | Two page builds during a card's check took roughly four minutes each |
| #1492 | A tested card gets merged even when main keeps moving | A tested card starts its merge over again and again because main has moved on |
| #1494 | Trying a card out by hand does not take up most of a session with a few long runs | Three long script runs took up most of a session while a card was tried out by hand |

#1122 and #1316 end with a question to the team in their text. That question belongs in the ticket's question field, which shows on the Signals page.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
