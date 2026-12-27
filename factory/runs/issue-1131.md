# Signals shows what waits for you, and Sieve says what it would do

**What is different**

- The number beside Signals is now what waits for you: Sieve's open tickets, plus the signals it hasn't sorted. On the numbers in the card, 124 becomes 33.
- A ticket that can be handed off says **What I'd do: …**. The card gets that line as Sieve's suggestion, beside the goal.
- The look back sees the open tickets and the findings of the last four weeks, and counts the same trouble there instead of reporting it again. A small thing that happened once is only noted on the card.
- No signal is deleted. Nothing to do by hand.

![The number beside Signals](issue-1131-signals.png)
![What I'd do, above the buttons](issue-1131-what-id-do.png)
![The same on a phone](issue-1131-phone.png)
![The same number beside the project](issue-1131-projects.png)
![The "ready to fix" box says it too (this ticket was set up by hand to get it there)](issue-1131-ready.png)

**Checked**

- [x] One number in all places, and it goes down
  In the demo project with the real Sieve: 7 before it ran, 8 for 8 tickets, 6 after two hand-offs (the same on Home and beside the project), 5 after one dismiss.
- [x] The real Sieve writes "What I'd do", and it reaches the card
  Example: "Show a short, quiet message that the basket is empty, with one button back to the shop, so people can carry on choosing." Pressing "Yes, do it" twice put it on the card once.
- [x] A ticket that joins an existing card (fixed while trying)
  The line posted onto card #902 began "Finish card #902 rather than start something new". Sieve's guide now says to name no card. The next such ticket (joining #901) named none.
- [x] The same trouble is reported once (real AI, made-up data, run while building)
  30 findings, 20 of them five troubles in other words, English and German. New reports: 25 before, 13 after, the same in all three runs. No different troubles were thrown together. Signals and Kobble's board were stand-ins. I read the results and did not run it again.
- [x] "What I'd do" reads well (real AI, made-up data, run while building)
  Ten ready tickets, read by a fresh AI reader told it runs a shop and doesn't build software (not a real person). It understood all ten and found no contradiction.
- [ ] Sieve says so when it knows no good way
  It never came up: every ticket that could be handed off had an obvious way. The guide asks for it.
- [ ] German and Italian on screen
  I read the new words in the files and did not switch the page's language.

**Good to know**

- Tickets made before this get their line the next time Sieve goes through, which you start when new signals are there. Tickets that are doubled already stay as they are.
- On a card that exists already, the suggestion arrives in a comment under your name, headed "Sieve's suggestion".
- On Kobble's public board, a post with the same title gets a thumbs up instead of a second issue. GitHub counts one thumbs up per account, so repeat sightings from one computer don't raise it further; they are counted on the finding here.
- Kobble's server had no "What must always work" list. This card drafted one, and main drafted another meanwhile. `packages/server/BLUEPRINT.md` now holds seven journeys covering both; please check they are the right ones. Its plugs table now lives only in `docs/reference/plugs-and-slots.md`, to keep the page within its size limit.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
