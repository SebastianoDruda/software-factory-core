# Mimic can have a switched-off product started

When a card changes a product that no page needs, Mimic and Bolt can now ask the factory to start it. It runs from the card's copy, together with what it needs, and is stopped when the step ends. If it does not start, they are told why and carry on. Mimic is also told at the start which products the card changes, and whether each one is running or switched off.

It works. A real Mimic asked for a switched-off service on the demo project, got it and tried it.

![A demo card where the real Mimic tried a service that had been switched off](issue-968-real-mimic.png)

**Two points the plan left open, as built**
- If Mimic finishes and a changed product never ran, the card's page says **Changed, but not tried running** and names it.
- Merging works as before: Mimic's word decides, so a card can still merge by itself with that note on it. If such a card should wait in Review for you instead, that is a small further change.

![The note on a made-up demo card, under what was and was not tried](issue-968-not-tried.png)

- [x] A real Mimic reads the message, asks for the switched-off service and tries it

  The demo card was "The till answers over the web". Mimic was told `Till: switched off`, asked for it, and checked its answers against the running service. This was in the first round of trying, before the latest main was brought in. The automatic tests for starting on request passed again today. The demo project has been reset since, so that card is no longer on its board.
- [x] A started service answers, can be restarted, and is gone after the step

  Checked by automatic tests with real programs and a made-up project, the agent's part played by the test. Asking twice answers that it already runs.
- [x] A start that fails gives the reason, and the step goes on

  Checked by automatic test, on the building side.
- [x] A changed product that was never started is named on the card's page, and reads well

  Looked at today on a made-up card put on the demo board (second picture).

**Good to know**
- A product that gets its start command during the same building step cannot be started by Bolt yet; Mimic, starting afterwards, can. That is what happened on the demo card.
- If the pages themselves do not start, nothing else can be asked for in that round, as before.
- The new note on the card's page is written in English, like the factory's other notes on cards.
- Nothing for a company to do when upgrading.
- In this copy the demo project and a made-up board stood in for a real project and GitHub.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
