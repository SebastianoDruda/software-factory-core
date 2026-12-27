# Signals shows what waits for you, and Sieve says what it would do

**What is different**

- The number beside Signals is now what waits for you: Sieve's open tickets, plus the signals it hasn't sorted. It is the same in the sidebar, on Home and beside the project. On the numbers in the card, 124 becomes 33.
- A ticket that can be handed off says **What I'd do: …**. The new card gets that line as Sieve's suggestion, beside the goal.
- The look back sees the open tickets and the findings of the last four weeks, and counts the same trouble there instead of reporting it again. A small thing that happened once is only noted on the card.
- No signal is deleted. Nothing to do by hand.

![The number beside Signals](issue-1131-signals.png)
![What I'd do, above the buttons](issue-1131-what-id-do.png)
![The same on a phone](issue-1131-phone.png)
![The same number beside the project](issue-1131-projects.png)

**Checked**

- [x] One number in all places, and it goes down on a hand-off
  In the demo project: 9 (5 tickets and 4 unsorted signals) in the sidebar and beside the project, then 8 after one hand-off. The new card carried Sieve's suggestion.
- [x] The same trouble is reported once (real AI, made-up data)
  30 findings, 20 of them five troubles in other words, English and German. New reports: 25 before, 13 after, the same in all three runs. No different troubles were thrown together, and the one small one-off was only noted. Signals and Kobble's board were stand-ins.
- [x] "What I'd do" reads well (real AI, made-up data)
  Ten ready tickets written by Sieve, read by a fresh AI reader told it runs a shop and doesn't build software (not a real person). It understood all ten and found no contradiction. On two it wanted more: what happens after the "sold out" warning, and whether cancelling itself works when the cause of the error is unknown.
- [ ] All checks in one run
  `npm run verify:all` takes longer than the 10 minutes a command may run here. I ran its parts one by one (all passed, coverage not measured) and the tests in thirds. Three tests expected the old behaviour; they are updated and pass.
- [ ] One browser test fails on this computer
  `sketch-notes-browser.test.ts` (where Doodle's note tags sit). This card changes nothing in that area; I did not run it on main.

**Good to know**

- Tickets made before this get their line the next time Sieve goes through, which you start when new signals are there. Tickets that are doubled already stay as they are.
- On Kobble's public board, a post with the same title gets a thumbs up instead of a second issue. GitHub counts one thumbs up per account, so repeat sightings from one computer don't raise it further; they are counted on the finding here.
- Kobble's server had no "What must always work" list. I drafted five journeys in `packages/server/BLUEPRINT.md`; please check they are the right ones. Its plugs table now lives only in `docs/reference/plugs-and-slots.md`, to keep the page within its size limit.
