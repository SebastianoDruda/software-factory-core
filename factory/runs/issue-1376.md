# Sieve no longer says what it would do

A ticket on Signals now shows Sieve's title and description, without "What I'd do". How to solve it is Doodle's part. Doodle's planning and a handed-off card get no suggestion from Sieve either.

**Before**
![A ticket with "What I'd do" above its buttons](issue-1376-before-ticket.png)

**After**, the same ticket, without a plan. Its saved file still held the old line.
![The same ticket with no line and no gap](issue-1376-after-ticket.png)

**After**, a ticket with Doodle's plan
![A planned ticket showing only the description and Doodle's plan](issue-1376-after-planned.png)

- [x] "What I'd do" is gone from an open ticket, from the list of bugs ready to fix, and from the words in English, German and Italian
  Seen on the page for an open and a planned ticket, with two made-up tickets saved with an old line. The ready list needs two clear bugs and was not opened; its line is removed from the code.
- [x] A ticket saved with the old line still loads, and the line is ignored
  Tested. The line also drops out of the saved file the next time it is written.
- [x] Sieve writes clear and easy tickets without it
  Tested, and seen in one run with the real Sieve.
- [x] Doodle's prompt and a handed-off card no longer contain it
  Tested; Doodle was not run for real.
- [x] With the real Sieve, descriptions still say what should be true
  One run on the demo's 7 new signals made 6 tickets, none with a suggestion. I found no solution slipped into them. Where somebody asked for a thing (a map, a dark look), the ticket names that thing. Examples:
  "Somebody who fills a basket, closes the shop and comes back later finds their items still in it."
  "Somebody on an older tablet who taps Pay is never left with a button that does nothing."

Nothing for a company to do. Cards already handed off keep the suggestion written in them. Sieve's guide and the docs follow, with a new decision record (1376) that replaces 1131.

In the copy's demo project I made and then replaced the saved tickets (they are now Sieve's real ones), and left **Sort and plan** switched off so that Doodle does not start by itself.
