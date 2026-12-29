# The demo now runs the copy's own `software-factory`

**Before:** in the demo, `npx software-factory --version` answered 0.1.9, an old release. The builder saw this in the demo that was running before the change.

**Now:** in the demo, `npx software-factory` runs the code of the copy that made it. The command is linked into the demo project and into the folders for its card and prototype copies. Nothing is installed or downloaded. Real projects don't change.

I tried this on the demo made fresh from this copy for this step, with the real Claude building one small card there (#921, "Say which Kobble builds here").

![The demo card's page: the builder's commands answered from this copy](issue-1200-demo-card.png)

- [x] A demo card built by the builder gets this copy's command, including the newer `verify --near`
  The card reached Review. In the builder's own card copy, the command led to `card-1200/packages/server/bin/software-factory.ts`, answered 0.16.16 (the same as this copy), and `verify --near` ran.
- [x] The same in both demo projects (Acme and Portal) and in a product folder inside them
  I watched which file actually ran. It was this copy's, also with the settings that `npm` hands down to programs it starts.
- [x] The demo's git does not show the link
  The new test for this also passes.
- [x] The link is still there after the builder finished a card and cleared its copy
- [~] Prototype copies
  The link is in both demo projects' prototype folders. I made no prototype, because the demo has no app to run one.

**Different from the plan:** the plan wanted the demo's git to show no new files. A demo already shows a few changes of its own (such as `factory/board.json`) that this card does not cause, so the test only checks that the link does not show up.

The lesson page was full, so the lessons about the demo project moved to their own page, "Trying Kobble on the demo project".

I switched the demo's builder off again. Card #921 stays in the throwaway demo.
