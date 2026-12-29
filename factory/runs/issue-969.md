# A copy's port settings no longer reach the tests Bolt runs

Before, every test Bolt ran in a card's copy also got the copy's port settings. A product that reads one could fail its tests there and nowhere else. Now Bolt's session doesn't have them. Its instructions name them with their values, to use only for starting a product or calling its server. A company has nothing to do.

Database names and addresses, data folders and test settings stay as they were. Servers Kobble starts in a copy get their ports as before. There is nothing to see on screen, so there are no pictures.

## Tried

- [x] Tests Bolt runs no longer see the port setting

  On Kobble's own copy, the session would now get no `KOBBLE_API_PORT`, and the instructions name it with its value. On a small made-up product, the test expecting the usual port fails with the setting and passes without it.

- [x] A real AI session follows the instruction

  I gave a real Claude session the settings and the new instruction text that Kobble builds, on the small made-up product. It ran the tests without the setting (passed), put `API_PORT=20799` in front of the server start, and the server answered on the copy's port. This was one run with a short task, not a whole Bolt build.

- [x] Database names, data folders and test settings stay, and Kobble's own servers keep their ports

  Covered by the new tests, which pass.

- [~] In a copy of Kobble, the tests that failed now pass without removing anything by hand

  I ran the 24 test files about copies, trying and the server twice, with the port setting and without: 116 tests passed both times. So I could not make the failure happen in Kobble itself, and I don't know which tests failed on the earlier cards.

- [ ] A whole Bolt build on a product with a port setting, in the running factory

  The demo project has no such setting, and adding one needs a push, which I may not do. To check: watch the next card built for a product with a second port.

## To know

- **A database address stays in the session**, even with a port in it (`postgres://localhost:…`). This differs from the plan's wording on purpose: without it a script could reach your own database.
- **The remaining risk:** if Bolt starts a server and forgets to put the value in front, it looks for the product on its usual port, where yours may be running.
- **Not changed: the session that ran until 22:44**, after the run had ended. The card mentions it, but the plan's fix doesn't cover it and nobody has reproduced it. A likely guess is a command that waited until its 10-minute limit. If it matters, it needs its own look.
- I added one small change: a code comment reworded. The quick check of nearby tests (`verify --near`) ran past my 10-minute limit after it, so I checked that file's format and lint and ran its two test files, which pass. All tests run before the merge.
- `packages/server` and `packages/dashboard` have no example settings file (`.env.example`). The team could add one.
