# A long blueprint can be split into linked pages

**What is different:** a product's libraries table or "What must always work" list can now sit on a page of its own, linked from `BLUEPRINT.md`. A full blueprint no longer has to lose unrelated text to make room for a new library's row. No screen changes, and teams have nothing to do.

It does what the card asks. I tried it on a made-up product with an over-long blueprint and one new library:

| What Bolt does | Size check at commit | Library check |
| --- | --- | --- |
| Adds the row to the full page | refused: the page grew | |
| Moves the table to a linked page, with the new row | passes | finds the library |

A full page still refuses a new row. Bolt has to move the table out, as planned; the refusal already says to split the page and link the parts.

- [x] The library check finds libraries named on a linked page
- [x] A link leading outside the product's folder adds no libraries
      Also a link that sits inside the folder but really points outside it. Covered by a test.
- [x] A table left in `BLUEPRINT.md` works as before, and no existing blueprint is split
- [x] Doodle is given the linked pages with the blueprint, under one 12,000-character limit
      Covered by a test. I also built Doodle's instructions for this project and for the example company; their blueprints link to no pages of their own.
- [x] Bolt is told which page the "What must always work" list is on
      Covered by a test.
- [x] Bolt's build guide says a blueprint may have such parts, without asking to split anything
- [ ] Doodle and Bolt, run with the real AI, make use of a split blueprint
      I checked what they are given, not a talk or a build. To try it: split a product's blueprint and ask Doodle which library it uses for a job in the moved table.

**Fixed while trying:** a blueprint linking to a folder whose name ends in `.md` crashed the reading of the blueprint. Such a link is now ignored.

**Also in this change, outside the card:** a test file now waits up to ten minutes for free "copy places" (the port numbers it reserves) instead of failing at once when other cards are testing. It has its own new test.

**Good to know**

- Only pages that `BLUEPRINT.md` itself links to count, not pages those link to.
- A moved table or list needs the same heading on its new page (`## Libraries`, `## What must always work`).
- The builder reported one "all goroutines are asleep - deadlock!" line in an earlier full test run that it could not explain. I did not run the whole suite again, only the tests of what changed.
