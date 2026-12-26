# Feature check of card #1067

<!-- prettier-ignore-start -->

The feature pages and lessons now sit in folders named like Kobble's sidebar, with lessons on working on Kobble in one of their own. Every folder has an overview that `check-docs --write` builds from the headings and `Answers:` lines of its pages. The order is kept, a new page goes last, and overviews are written again when main is brought into a card's branch.

Old page → new pages (under `docs/reference/`):
- `features/prototypes.md` → `features/planning/prototypes/`: prototypes, building, running, copies, start-command, screens
- `features/explorations.md` → `features/planning/`: explorations, doodle-and-expert, hand-off
- `features/factory.md` → `features/factory/`: factory, how-it-builds, builder, board-reading
- `features/setup.md` → `features/everywhere/`: setup, project-files
- `lessons/building-the-page.md` → `lessons/working-on-kobble/`: building-the-page, page-data, looking-at-the-page, size-limits-docs

While checking I fixed one broken link (in the example company's README), three "below" references that now pointed at another page, and two overview lines that still named things moved to their own pages.

Kobble's own builder runs the pinned release. Until a new release is out and pinned, it does not yet settle two cards clashing on an overview, so such a clash goes to the normal conflict step.

## Proof

It works as intended: all 9 promises proven.

1. Features and lessons sit in folders by area (Signals, Planning, Factory, Testing, Shipping, Everywhere, and Working on Kobble for lessons), each page where the plan puts it.
   - **Did:** Checked every page named in the plan against its planned folder and looked for pages left loose in features/ or lessons/.
   - **Saw:** All 136 listed pages are where the plan says, prototype pages dropped the 'prototype-' prefix, and no loose page is left. Pages added since the plan sit beside their neighbours.
   - **Verdict:** Proven
2. Every folder has an overview listing the folders in it, then its pages, each with one line on what it is.
   - **Did:** Read the two top overviews and the folder overviews under features/ and lessons/.
   - **Saw:** For example, Factory lists Cards, Checks and Copies first, then The Factory, How it builds, The builder and the rest, each with the question it answers.
   - **Verdict:** Proven
3. Overviews are written from the pages: order kept, a new page goes last, a removed page leaves, an index without the mark is left alone, and an out-of-date one fails the check. Flat docs pass as before.
   - **Did:** Ran packages/knowledge-base/test/overviews.test.ts (5 of 5 pass), check-docs --write on this repository after editing two pages' lines, and check-docs on the demo project, whose docs are flat.
   - **Saw:** The tests assert each of these behaviours. --write updated the Factory and Planning overview lines from the pages, and the flat demo docs passed.
   - **Verdict:** Proven
4. Two cards that both add a page don't clash on an overview: it is written again when main is brought in.
   - **Did:** Ran packages/core/test/main-merge.test.ts (10 of 10 pass). Then, in a scratch repository holding these docs, two branches each added a page to the prototypes folder and the Factory lessons, and I ran the product's mergeMain.
   - **Saw:** Plain git merge clashed on both overviews. mergeMain left no clash, committed 'Bring in the latest main', listed both new pages at the end of each overview, and a second write changed nothing.
   - **Verdict:** Proven: Seen with the real merge function on the real docs, not through a card on the builder: that needed pushing to the demo's origin, which was not allowed.
5. Only places change: the pages' text stays apart from links and paths, and the number of pages is the same apart from overviews and the split.
   - **Did:** Compared each moved page with its version on main with link targets blanked, and each split page's lines against the old page.
   - **Saw:** All unsplit pages match except the knowledge-base page, which gained a paragraph describing the overviews. The split pages lost no line; only headings, first lines and links are new. The one reformatted line is a table row's padding.
   - **Verdict:** Proven
6. The five over-long pages are split by subject into pages with clear names that can be read on their own, without skipping the size check.
   - **Did:** Read the new pages' titles, questions and cross-references, counted words on every page, and saw the commit's size check run.
   - **Saw:** No page is over 1,200 words and none is a 'part 2'. Three 'below' references that pointed at another page are now named links. The general 'Rules', 'Where it lives' and 'Checked' sections stay on each topic's first page.
   - **Verdict:** Proven
7. Links to the old pages and their sections lead to the right new page, in docs/ and the whole repository.
   - **Did:** Ran a check of every Markdown link and section anchor in the repository, traced every old link into the five split pages to its new target, and ran check-docs.
   - **Saw:** Old section links such as 'the hand-off', 'the Expert' and 'the project files' now open the new page holding that section. One broken link in examples/acme/README.md was fixed; after that only missing screenshot files in old run notes remain, which have nothing to do with the move.
   - **Verdict:** Proven
8. A moved page keeps its history.
   - **Did:** Ran git log --follow on the moved versions and setup pages.
   - **Saw:** Both show commits from before the move.
   - **Verdict:** Proven
9. It is written down which folder a new page goes in, and nothing expects a page directly in features/ or lessons/.
   - **Did:** Read the new section in how-to/maintain-the-knowledge-base.md and searched the code and skills for paths into these folders.
   - **Saw:** The how-to has a 'Which folder' section, the private-notes guide mentions folders, and the remaining references are to the two top index pages, which still exist, or to the flat template new projects get.
   - **Verdict:** Proven

## Next step

The docs are in folders with overviews, the pages' text is kept, and the links lead to the right places.

<!-- software-factory:check {"promises":[{"promise":"Features and lessons sit in folders by area (Signals, Planning, Factory, Testing, Shipping, Everywhere, and Working on Kobble for lessons), each page where the plan puts it.","verdict":"proven","did":"Checked every page named in the plan against its planned folder and looked for pages left loose in features/ or lessons/.","saw":"All 136 listed pages are where the plan says, prototype pages dropped the 'prototype-' prefix, and no loose page is left. Pages added since the plan sit beside their neighbours."},{"promise":"Every folder has an overview listing the folders in it, then its pages, each with one line on what it is.","verdict":"proven","did":"Read the two top overviews and the folder overviews under features/ and lessons/.","saw":"For example, Factory lists Cards, Checks and Copies first, then The Factory, How it builds, The builder and the rest, each with the question it answers."},{"promise":"Overviews are written from the pages: order kept, a new page goes last, a removed page leaves, an index without the mark is left alone, and an out-of-date one fails the check. Flat docs pass as before.","verdict":"proven","did":"Ran packages/knowledge-base/test/overviews.test.ts (5 of 5 pass), check-docs --write on this repository after editing two pages' lines, and check-docs on the demo project, whose docs are flat.","saw":"The tests assert each of these behaviours. --write updated the Factory and Planning overview lines from the pages, and the flat demo docs passed."},{"promise":"Two cards that both add a page don't clash on an overview: it is written again when main is brought in.","verdict":"proven","why":"Seen with the real merge function on the real docs, not through a card on the builder: that needed pushing to the demo's origin, which was not allowed.","did":"Ran packages/core/test/main-merge.test.ts (10 of 10 pass). Then, in a scratch repository holding these docs, two branches each added a page to the prototypes folder and the Factory lessons, and I ran the product's mergeMain.","saw":"Plain git merge clashed on both overviews. mergeMain left no clash, committed 'Bring in the latest main', listed both new pages at the end of each overview, and a second write changed nothing.","doubts":[1]},{"promise":"Only places change: the pages' text stays apart from links and paths, and the number of pages is the same apart from overviews and the split.","verdict":"proven","did":"Compared each moved page with its version on main with link targets blanked, and each split page's lines against the old page.","saw":"All unsplit pages match except the knowledge-base page, which gained a paragraph describing the overviews. The split pages lost no line; only headings, first lines and links are new. The one reformatted line is a table row's padding."},{"promise":"The five over-long pages are split by subject into pages with clear names that can be read on their own, without skipping the size check.","verdict":"proven","did":"Read the new pages' titles, questions and cross-references, counted words on every page, and saw the commit's size check run.","saw":"No page is over 1,200 words and none is a 'part 2'. Three 'below' references that pointed at another page are now named links. The general 'Rules', 'Where it lives' and 'Checked' sections stay on each topic's first page."},{"promise":"Links to the old pages and their sections lead to the right new page, in docs/ and the whole repository.","verdict":"proven","did":"Ran a check of every Markdown link and section anchor in the repository, traced every old link into the five split pages to its new target, and ran check-docs.","saw":"Old section links such as 'the hand-off', 'the Expert' and 'the project files' now open the new page holding that section. One broken link in examples/acme/README.md was fixed; after that only missing screenshot files in old run notes remain, which have nothing to do with the move."},{"promise":"A moved page keeps its history.","verdict":"proven","did":"Ran git log --follow on the moved versions and setup pages.","saw":"Both show commits from before the move."},{"promise":"It is written down which folder a new page goes in, and nothing expects a page directly in features/ or lessons/.","verdict":"proven","did":"Read the new section in how-to/maintain-the-knowledge-base.md and searched the code and skills for paths into these folders.","saw":"The how-to has a 'Which folder' section, the private-notes guide mentions folders, and the remaining references are to the two top index pages, which still exist, or to the flat template new projects get."}],"next_step":{"answer":"ready","say":"The docs are in folders with overviews, the pages' text is kept, and the links lead to the right places."}} -->

<!-- prettier-ignore-end -->
