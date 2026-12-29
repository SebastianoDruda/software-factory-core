# Sieve no longer says what it would do

A ticket on Signals now shows Sieve's title and description, without "What I'd do". How to solve it is Doodle's part. Doodle's planning and a handed-off card get no suggestion from Sieve either.

**Before**

![A ticket with "What I'd do" above its buttons](issue-1376-before-ticket.png)

**After**, the same ticket, without a plan. Its saved file still held the old line.

![The same ticket with no line and no gap](issue-1376-after-ticket.png)

**After**, a ticket the real Doodle planned

![A planned ticket with its description and Doodle's plan, no line from Sieve](issue-1376-after-planned.png)

**After**, the list of clear bugs ready to fix, with made-up bugs saved with an old line

![The ready list shows only the title and what was agreed](issue-1376-after-list.png)

- [x] "What I'd do" is gone from open tickets, the ready list and a row
  Seen on the built page, also for tickets whose saved file still held an old line. The words are removed in English, German and Italian.
- [x] A ticket saved with the old line still loads, and the line is ignored
  Seen on the page and tested. The line drops out of the saved file the next time it is written.
- [x] With the real Sieve, descriptions still say what should be true, without a solution
  One run on the demo's new signals made 6 tickets, none with a suggestion. Where somebody asked for a thing (a map), the ticket says so as "the idea as it came in". For example: "Somebody who puts items in the basket, closes the shop and comes back later finds the basket as they left it."
- [x] Doodle's planning gets no suggestion from Sieve
  The real Doodle planned two tickets whose saved files held an old line. That the line is not in Doodle's prompt is checked by a test.
- [x] A handed-off card gets no suggestion from Sieve
  Handed a ticket with an old line to Bolt: nothing was added to card #52. Bolt was off, so nothing was built.

Nothing for a company to do. Cards handed off earlier keep the suggestion written in them. Sieve's guide and the docs follow, with a new decision record (1376) that replaces 1131.

Tried in the demo project, where the made-up board stood in for GitHub. To reach some states I edited the demo's saved tickets (changed their way out and added old lines); the Sort and plan switch is left off there.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
