# A card that can't be merged yet says why once, with one button

- A card that only clashes with main has one button, **Merge**. Where Kobble does not merge itself, it is **Resolve**.
- A card whose merge stopped and also clashes shows one message above the columns. The card on the board keeps only its red border and **Clash** sign.
- The open lines on a card show bold, italic and code instead of the signs.
- When every failure of the tests is a time-out, the card says "the tests ran out of time". The merge still stops.

![One message with one button for a card that stopped and clashes](issue-1358-message.png)
![The card on the board: red border, Clash sign, no stars](issue-1358-card.png)
![A card that only clashes: one Merge button](issue-1358-clash.png)

**One thing to know.** A merge can also stop on a **question**. Then the question shows above the columns, and the card still has its red "Clashes with main" box with **Merge**. That is two places for one stop. It was like this before, and the plan only named the yellow box, so I did not change it. It is now card #1402.

## Tried in the demo

The demo stood in for GitHub. I added the time-out stop and the open lines to a demo card (#922) by hand.

- [x] A card that stopped and clashes shows one message with one button, on a computer and at phone width
- [x] Pressing it (twice, in a hurry) asks first, because Mimic said it needs you, and merges nothing yet

  ![The question before the merge, on a phone](issue-1358-ask.png)
- [x] **Merge anyway** starts the merge, and the message goes away

  The merge then settled the clash as far as it could and asked a real question: 2 days or 6 days?

  ![The merge running on the card](issue-1358-merging.png)
- [x] A card that only clashes has one box with **Merge**
- [x] A line with bold text shows no stars: on the board, in the question before a merge and in the open card
- [x] The open card says it once: the message, the clash line, and a single **Merge** below

  ![The open card](issue-1358-panel.png)
- [~] Time-outs are told apart from real failures

  On real output of Node's test runner: time-outs only say "ran out of time", one real failure beside them does not. A time-out inside a nested test still reads as "red". A test covers a merge that stops this way. I did not see a real merge time out in the app.
- [~] A code host where Kobble does not merge shows only **Resolve**

  A test covers it. The demo has no such host.

## What to know

- A project's own test wait counts as a time-out only when its error begins "Timed out waiting". The waits in Kobble's own tests now say so.
- The bold text on Home was not seen: the demo had no such line there. It uses the same part as the board.
- The copy has no `.env` example for the page or the server. Adding one would help.
- Nothing for a company to do.

<!-- software-factory:untried dashboard,server -->
## Changed, but not tried running

The card changes these, and they were never started while it was tried:

- Kobble's page
- Kobble's server
<!-- /software-factory:untried -->
