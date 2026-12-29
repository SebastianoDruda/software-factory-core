# A Backlog issue handed to Bolt no longer gets a second card

**What is different:** when a signal is a Backlog issue, sending it to the builder (Sprocket, or the Signals Fix route) now moves that issue itself to To do. A bug is labelled a bug. With several signals, the oldest issue moves and the other issues are closed into it. An issue only Kobble can fix stays in Backlog with the reason on it. An exploration made from such a signal remembers the issue, so its hand-off fills that issue in.

![Sprocket hands S-0007 to Bolt: #50 is in To do](issue-1325-handed-off.png)

![To do holds the issues themselves (#50, #51, #921, #924); #52 is in Done, closed into #51](issue-1325-to-do.png)

I tried all of it in the demo, with the real AI for Sprocket, Doodle and the Kobble check. No second card appeared in any of these:

- [x] Asking Sprocket to send S-0007 moves issue #50 to To do, with no new card

  Sprocket answered "Handed off to Bolt, #50 is in To do". The card keeps the issue's own title.

- [x] The Fix route moves the issue itself to To do, with no new card

  No button uses this route, so I called it from the page.

- [x] Several signals: the oldest issue moves, the other is closed into it

  #51 went to To do with #52's words as a comment. #52 is closed with "Moved into #51". I sent the request twice at once: the second was refused and nothing was doubled.

- [x] A bug is labelled a bug before the move

  I changed bug issue #924 to "feature" after it had become a signal. Fix moved it to To do labelled a bug again. That the label comes first is checked by the new test.

- [x] An issue only Kobble can fix stays in Backlog, with no new card

  A made-up issue about the factory's own pages stayed in Backlog, marked stuck, with the reason on it. Sending to Kobble is off in the demo, so nothing was sent.

- [x] An exploration of a Backlog signal hands off onto its own issue

  Sprocket sent a signal from issue #923 to Doodle, and I pressed **Send it to be built**. #923 got the plan and no new card was made. It waits in Backlog because the check had a question for the owner.

One fault is left, outside this card: a signal with a ticket Sieve made can likely still get a second card through Sprocket or Fix. I read that in the code and did not try it. It is now #1426.

In the demo I switched **Sort and plan** off on Signals and added test issues #921 to #924.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
