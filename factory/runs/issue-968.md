# Mimic can have a switched-off product started

When a card changes a product that no page needs, Mimic (and Bolt) can now ask the factory to start it. It runs from the card's copy, together with what it needs, and is stopped when the step ends. If it does not start, they are told why and carry on.

Mimic is also told at the start which products the card changes, and whether each one is running or switched off.

**Two points the plan left to me**
- If Mimic finishes and a changed product never ran, the card's page now says **Changed, but not tried running** and names it.
- Merging works as before: Mimic's word decides. A card can still merge by itself with that note on it. Mimic is told to leave unticked what it did not see running. If such a card should wait for you in Review instead, that is a small further change.

- [x] A switched-off service is started on request, answers, can be restarted, and is gone after the step

  Tested with a made-up project, using real programs and the real start control, with the agent's part played by the test.
- [x] A start that fails gives the reason, and the step goes on
- [x] Mimic's message names the changed products and which are off
- [x] The card's page names a changed product that was never started
- [ ] A real Mimic reads the message and asks for the product

  Not tried with the real AI: the factory running this card still has the old code. You will see it on the first card, after this is released, that changes only a service.

**Good to know**
- If the pages themselves do not start, Mimic cannot ask for anything else in that round, as before. It is still told what the card changes.
- The new tests, those for the code around them, lint, types, unused code, copy-paste and the docs-follow check pass. The full suite runs longer than a command may here, so I did not finish it.
- Nothing for a company to do when upgrading.
