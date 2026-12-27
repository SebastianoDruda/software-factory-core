# A long blueprint can be split into linked pages

**What is different:** a product's libraries table or "What must always work" list can now sit on a page of its own, linked from `BLUEPRINT.md`. A full blueprint no longer has to lose unrelated text to make room for a new library's row. No screen changes, and teams have nothing to do.

- [x] The library check finds libraries named on a linked page
      Covered by a new test. I also ran it on a made-up product: with the table moved and linked, nothing was reported; with the link removed, the library was.
- [x] A link leading outside the product's folder adds no libraries
      Also a link inside the folder that really points outside it (a symlink).
- [x] Doodle gets the linked pages with the blueprint
      One 12,000-character limit covers all of them; a page that is cut or left out is named. Covered by a test; I did not run a Doodle talk with the real AI.
- [x] Bolt is told which page the "What must always work" list is on
      Covered by a test.
- [x] Bolt's build guide says a blueprint may have such parts, without asking to split anything
- [x] The size limit, existing blueprints and a table left in `BLUEPRINT.md` work as before

**The red test run, and its fix**

The end of the failure list showed test files that could not get "copy places" (the port numbers each test file reserves). When I looked, up to 21 of the 24 sets were taken by other runs on this computer, and a file that found none failed at once. A test file now waits for a free set, for at most ten minutes. This is outside the card's own subject; no test was changed or skipped, and one new test covers the waiting.

All 628 test files then passed, run in eight batches. The report also held one line, "all goroutines are asleep - deadlock!", that I did not see again and cannot explain. I did not measure coverage. With several cards testing at once, a full run now takes longer instead of failing.

**Good to know**

- Only pages that `BLUEPRINT.md` itself links to count, not pages those link to.
- A moved table or list needs the same heading on its new page (`## Libraries`, `## What must always work`). A page with only a `# Libraries` title is not found. The build guide says this.
- The library check's message now also mentions a table on a linked page.
- The kits now use `remark` to read the links, the same library and version the knowledge base checks already use.
- I hit this card's own problem: my paragraph in `docs/reference/factory-folder.md` made that long page grow, so the commit was refused. I left that page unchanged; the two feature pages about the checks and the list describe the change.
