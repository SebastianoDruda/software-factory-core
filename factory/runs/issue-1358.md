# A card that can't be merged yet says why once, with one button

- A card that only clashes with main has one button, **Merge**. Where Kobble does not merge itself, it is **Resolve**.
- A card whose merge stopped and also clashes shows one message above the columns. The card on the board keeps only its red border and **Clash** sign.
- The open lines on a card show bold, italic and code instead of the signs. This is also true on Home and in the question before a merge.
- When every failure of the tests is a time-out, the card says "the tests ran out of time". The merge still stops.

![One message with one button for a card that stopped and clashes](issue-1358-message.png)
![The card on the board: red border, Clash sign, no stars](issue-1358-card.png)
![A card that only clashes: one Merge button](issue-1358-clash.png)
![The same message on a phone, asking before it merges](issue-1358-ask.png)
![After Merge anyway: the merge has started](issue-1358-merging.png)

## Tried in the demo

The demo stood in for GitHub. I added the stop and the open lines to a demo card (#925) by hand. No real test run timed out in the demo.

- [x] A card that stopped and clashes shows one message with one button, on a computer and at phone width
- [x] Pressing it asks first (Mimic says it needs you), then starts the merge. I stopped it, and nothing was merged
- [x] A card that only clashes has one box with **Merge**
- [x] A line with bold text shows no stars
- [~] The open card says it once
      Seen for a clash alone. With a stop too, the browser kept restarting on a very busy computer. The code gives the message no button of its own there.
- [~] Time-outs are told apart from real failures
      Tested on real output of Node's runner, and on written examples for Vitest, Jest and Playwright.
- [~] A code host where Kobble does not merge shows only **Resolve**
      Covered by a test, not seen in the demo.

## Checks

- Format, lint, types and docs checks passed.
- 138 server tests and 94 dashboard tests near the change passed.
- The full set of nearby tests takes longer than one command may run here, so I did not finish it.

## What to know

- A project's own test wait counts as a time-out only when its error begins "Timed out waiting". I changed the waits in Kobble's own tests to say so.
- A time-out inside a nested test, or output that can't be read in full, still reads as "red".
- In the open card, a stopped **Resolve** still shows **Resolve again** beside **Merge**. They do different things, and the plan kept that.
- I moved "When it stops" from the merging page to its own page, because the page grew too long.
- Nothing for a company to do.
- The copy has no `.env` example for the page or the server. Adding one would help.
