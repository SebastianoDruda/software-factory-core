# Card 1067: the docs in folders, with overviews written from the pages

Card: https://github.com/danielplan/software-factory-core/issues/1067

## Where it stands

**Built and committed, all of it.**

- Overviews: `packages/knowledge-base/src/overviews.ts` (check, `--write`,
  bringing main in). Tests: `overviews.test.ts`, `main-merge.test.ts`.
- The owner answered A: split the five long pages by subject while moving.
  Commit "Split the five long docs pages by subject" (text word for word),
  then the move in the next commit, so `git log --follow` keeps history.
- All 140 old pages moved, with 14 new ones from the split; in the move, only links and paths
  changed (the two root overviews excepted).
- `scripts/verify-all.mjs` runs this repository's own `check-docs`: the pinned
  release knows no overviews.

## Old page to new pages

- features/prototypes.md: planning/prototypes/ prototypes, building, running,
  copies, start-command, screens
- features/explorations.md: planning/ explorations, doodle-and-expert, hand-off
- features/factory.md: factory/ factory, how-it-builds, builder, board-reading
- features/setup.md: everywhere/ setup, project-files
- lessons/building-the-page.md: working-on-kobble/ building-the-page,
  page-data, looking-at-the-page, size-limits-docs

## Decisions

- New since the plan's list: what-must-always-work to factory/, phone-simulator
  to factory/checks/, new-products and shared-memory to everywhere/.
- No `Answers:` line of an old page is changed: the short lines of the old
  features table are fragments, not questions.
- size-limits.md is at its limit, so the two lessons on docs limits have their
  own page.
- `factory/kobble/` (Kobble's own records) is not rewritten. Bare names such
  as `features/factory.md` in old runs' prose are history and stay.

## Reach

Links and paths in docs, README, runs, factory/runs and two code comments.
No screen changes.

## Feature check

Nothing on a screen changes, so no browser.

### Journeys

1. **Find a page.** Read the two root overviews and every folder's overview.
2. **Nothing but places changed.** Each moved page compared with main: links
   and paths only (knowledge-base.md also describes the overviews). The split
   pages keep every line.
3. **Links.** Every Markdown link and anchor in the repository, and every old
   link into the five split pages.
4. **Two branches add a page.** `mergeMain` on a scratch repo with these docs:
   plain git clashes on two overviews, `mergeMain` leaves none. Not through a
   card: pushing to the demo's origin was not allowed.

### Fixed while checking

- `examples/acme/README.md` linked the old environment page.
- Three "below" references pointed at another page since the split.
- The `Answers:` lines of factory.md and explorations.md still named what now
  has its own page (the builder, the hand-off).

### Later

- The split pages' "Rules", "Where it lives" and "Checked" sections stay on the
  first page of each topic (text is #1069).
