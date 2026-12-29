# The demo now runs the copy's own `software-factory`

**Before:** in the demo, `npx software-factory --version` answered 0.1.9, an old release. I saw this in the running demo project of this copy.

**Now:** in a freshly made demo, `npx software-factory` runs the code of the copy that made it. When the demo is made, the command is linked into the demo project and into the folders for its card and prototype copies. Nothing is installed or downloaded.

- [x] A new demo's project, a card copy of it, and the shop inside that card copy all run this copy's command
  Covered by a test, and tried by hand on a demo made in the scratch folder.
- [x] The demo's git does not show the link
- [~] A demo card built by the builder, using a newer command
  Not tried: no AI run. The demo that was already running for this step was made before the change, so it still has the old behaviour until it is made afresh.

**Different from the plan:**
- The plan's test said the demo's git shows no new files. A new demo already shows `factory/board.json` as new, which this change does not cause, so the test only checks that the link does not show up. I left that file as it is.
- The lesson page was full, so the lessons about the demo project, including the new one, are now on their own page, "Trying Kobble on the demo project". The page on the demo environment describes the change too.
