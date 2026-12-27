# Cards Doodle draws work again in the released Kobble

In the built Kobble, a drawn card runs again, looks as drawn and its buttons answer. The cause: the release shortens function names, and Doodle's notes called one by its old name.

![The built page: the real Doodle drew both cards, and a tap on 12:00 reached the chat](issue-1124-tapped.png)

**What is different**

- A stopped card keeps its look.
- Cards the old release marked as broken run again after the update.
- Doodle now gets a picture of the board and of one card when it looks.
- Publishing a release first opens the built page in a real browser, and stops if something is broken.
- The demo copy of Kobble serves the built page on its own address.

**Tried** (built page, real Doodle, made-up board instead of GitHub)

- [x] Asked Doodle for a card with time buttons and one with a slider: both drawn, styled and running. A double tap sent one answer.

- [x] A card marked broken by the old release runs. A really broken one stops alone and keeps its look. Doodle then made a working version.

  The second card shows its old, broken version here, picked with the arrow.

  ![An old mark no longer stops a card; a really broken version stops but stays styled](issue-1124-old-mark.png)

- [x] Doodle really receives pictures, also with several projects on one Kobble. It described colours and positions that the words don't hold.

- [x] **Found and fixed:** on a full, zoomed-out board, Doodle's close-up of one card was a tiny crop of the wrong spot.

  On the Board gallery it got only the word "self" instead of a card. The picture was taken before the board had moved. It now waits, and a new test fails without this. Close-up after the fix:

  ![Doodle's close-up of a sketch on the Board gallery](issue-1124-doodle-look.jpg)

- [x] The Board gallery in the built page: no card stopped, notes drawn, no script errors.

- [x] The pre-publish check passes on a release built from this code (about 30 seconds) and refuses the old one (`drawNotes is not defined`).

- [ ] A real publish.

  Only releasing shows it. The check needs Chrome, or downloads Chromium.

- [ ] All of the factory's checks in one run.

  I ran lint, types and the tests around my fix. One test fails on this computer, "a chip right under a line of text". The builder saw it fail without this change too.

**Earlier trials by the builder (real Doodle, I did not repeat them)**

Five times each: a broken card (5 of 5 said so and repaired it), a cut-off card (5 of 5 fixed it), a "fine" card (5 of 5 redrew it, its buttons did touch).

**For you to know**

- Each time Doodle looks at the board it now takes about 10 seconds longer, and it often looks more than once in an answer.
- Main now has its own "What must always work" list for Kobble's server, with seven journeys. It replaces the four the builder drafted. I kept all seven, added what only the draft had (the exploration board, the upgrade, serving a project's page), and shortened the wording so the page stays within its size limit. Please check those in `packages/server/BLUEPRINT.md`.
- The copy has no `packages/server/.env` or `packages/dashboard/.env`. Nothing needed them; an `.env.example` for each would help.
- The trials left explorations X-7, X-8, X-90 and X-200 to X-230 in the demo project.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fplanning%22%2C%22setUp%22%3A%22an%20exploration%20with%20the%20idea%20%5C%22Customers%20should%20pick%20a%20pickup%20time%20when%20they%20order.%20Draw%20me%20a%20card%20with%20three%20time%20buttons.%5C%22%2C%20real%20AI%22%7D -->
