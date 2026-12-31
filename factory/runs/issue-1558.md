# Take back now also takes the card out of Stuck

On Signals, **Take back** now takes the card out of **Stuck** on the Factory page too. It leaves at once, without pressing **Read it again**. What was written on the card stays there.

Before: a card held as "Kobble's to fix" (bottom right), 12 cards waiting.

![Before Take back: the held card is under Stuck, 12 cards](issue-1558-before.png)

After Take back: it is gone and 11 cards wait.

![After Take back: 11 cards, the held card is gone](issue-1558-after.png)

And the ticket is back on Signals, with its button for Bolt.

![The ticket is back on Signals, under Basket and paying](issue-1558-signals.png)

- [x] A held card taken back leaves Stuck, and its ticket is back on Signals

  Tried in the demo project with the real buttons. **Let Bolt fix it** ran the real check, which held card #921 as "Kobble's to fix". Then **Take back** under **Passed on and finished**, pressed twice in a hurry: one ticket came back, the count went from 12 to 11, and the card sits in Backlog with its notes.
  To get there I edited a demo ticket by hand into a Kobble problem. A note I typed about one was put away by Sieve as Kobble's own, twice. That is why the card in the first picture still has the old ticket's title ("The basket is empty…").

- [x] If the board refuses to take the mark off, the ticket stays in the finished list and Take back can be pressed again

  Read in the change and its test, not tried in the app: the demo's board can't be made to refuse.

- [x] A card in To do is still taken back as before, and one being worked on is still refused

  Read in the tests, not tried in the app.

Cards taken back before this change keep their old mark. As planned, nothing cleans them up; Sprocket can take the mark off a card when asked.

The demo project keeps what I made there: the note I typed (put away), the edited ticket and card #921. I also switched **Sort and plan** off on its Signals page.

This card is a bug.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
