# Lessons: trying Kobble on the demo project

[Knowledge base](../../index.md) · [Lessons](../index.md)

**Type:** Reference · Answers: what can the demo project of a copy do, and how is it made and started by hand?

- **The demo project has no app**, so a prototype made there ends with
  "could not get your app to start". That is the demo, not a defect; a
  running prototype under the situation switch needs a real project.
- **The demo project can be made and started by hand on a port of your own.**
  `node --experimental-strip-types scripts/make-environment.ts ../<copy>-demo-server`
  makes it once; edit a board in it, then start the server on the folder with
  `--port <your port> --no-open` (`kobble-demo-server.mjs` would make it fresh
  again and wipe the board). The page of an exploration is `/explorations/X-1`.
  Stop it by the saved process id. A test that creates an exploration expects
  the next free id after the example's own (`examples/acme` holds X-1 to X-5
  now, and `explorations.test.ts` still expects X-4: that failure was there
  before card 530).
- **The demo project has the factory's skills, and a card built there can reach
  Review.** `scripts/make-environment.ts` installs them before the first
  commit; a real builder took a one-line card from To do to Review in a few
  minutes ([card 656](../../../factory/runs/issue-656-five-small-fixes.md)).
  A card made with `card new` is not on the page until "Read it again" (it
  has no event); the builder's own moves are. The browser keeps the window
  size an earlier command set, so resize it before a screenshot.
- **In the demo, `npx software-factory` is the copy's own code.**
  `scripts/make-environment.ts` links the command into the demo project's
  `node_modules/.bin`, and into the folders of its card and prototype copies,
  so a kobold there gets the commands the copy has. Elsewhere in this
  repository it stays the last release, and the copy's code is
  `software-factory-source`.
- **Wait for a demo card with `demo`.** `wait_for` reads the team's board
  unless it is given the demo project's folder (`demo: <copy>-demo-server`)
  beside `card` and `column`
  ([how a step waits](../../features/factory/cards/waiting.md)).
- **Deleting a used demo takes long, so no start waits for it.** A second
  start deleted the demo's card copies, installed packages and all, before it
  did anything else, and on one Linux computer never finished. Keep: move old
  folders aside and delete them after the server started. After making the demo
  by hand, `…-old-<time>` folders stay until a start command runs
  ([card 1192](../../../factory/runs/issue-1192.md)). A start script that runs
  copies of any age does the moving itself, with its own code, and says each
  step, so a slow start shows where it is
  ([card 1317](../../../factory/runs/issue-1317.md)).
