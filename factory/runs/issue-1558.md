# Take back now also takes the card out of Stuck

On Signals, **Take back** takes the stuck mark off the card and has the Factory read the board again. The card leaves **Stuck** at once, without pressing **Read it again**. What was written on the card stays there.

![Before Take back: the demo's card is under Stuck, 12 cards](issue-1558-before.png)
![After Take back: 11 cards, without reading the board again](issue-1558-after.png)
![The ticket is back on Signals](issue-1558-signals.png)

- [x] A held card taken back leaves Stuck; the count went from 12 to 11, and the ticket is back on Signals
  Tried in the demo project with the real Take back button. The held card was set up by hand: no demo ticket was ready for Bolt, so one was edited into a clear bug, and after **Let Bolt fix it** the card was held with the same stuck mark and move to Backlog, using the note for an open decision. Bolt's own "only Kobble can fix it" check was not run.
  My first real try with a note about a Kobble fault did not get that far: Sieve put it away as Kobble's own.
  This try was made before the latest main was brought in. Main did not change Take back, and the near checks pass with it; I did not try it in the app again.
- [x] If the board refuses to take the mark off, the ticket stays under **Passed on and finished** and Take back can be pressed again (test)
- [x] A card in To do is still taken back as before, and one being worked on is still refused (tests)

The demo project used for that try keeps what was made there: that note (put away), and card #923, in Backlog as its ticket.

Cards taken back before this change keep their old mark. As planned, nothing cleans them up; Sprocket can take the mark off a card when asked.
