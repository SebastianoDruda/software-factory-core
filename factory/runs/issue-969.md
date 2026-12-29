# A copy's port settings no longer reach the tests Bolt runs

Bolt's session in a card's copy no longer has the products' port settings. Its instructions name them with their values, for starting a product or calling its server. Database names and addresses, data folders and test settings stay as they were, and servers Kobble starts in a copy get their ports as before. A company has nothing to do.

## Looked for first

- The setting does reach Bolt: this very session, started by the running Kobble, had `KOBBLE_API_PORT` set to the copy's server.
- With a small made-up product, its test expecting the usual port **failed** with what the session got, and passes with the fix.
- In Kobble's own project the failure did **not** happen: with `KOBBLE_API_PORT` set, about 3,300 tests ran before the change and none failed. The failures recorded on two earlier cards are gone today, and I did not find which test they were.

## Tried

- [x] The session gets no port setting and keeps database names and addresses
- [x] The instructions name each port setting with its value
  A test runs a real build turn with a pretend Claude.
- [x] Servers Kobble starts in the copy still get every port
- [x] Near checks (lint, format, types, 13 tests)
- [ ] A real Bolt session on a product with a port setting, after the change
  The demo project has none, and adding one there needs a push, which I may not do.

## To know

- **One difference from the plan:** a database address such as `postgres://localhost:…` stays in the session, although it has a port. Without it a script could reach your own database.
- **The risk this leaves:** if Bolt starts a server and forgets to put the value in front, it looks for the product on its usual port, where yours may be running.
- **Not changed: the session that ran until 22:44.** I did not reproduce it. Today a session ends with everything it started, and one command is cut off after 10 minutes. If the unanswered command ran into that limit, that would explain the 8 minutes, but that is a guess.
- Only Bolt's session (building and the steps that run in it) got these settings; I found no other agent session in a copy that does.
- `packages/server` and `packages/dashboard` have no example settings file (`.env.example`); the team could add one.
