# #1069 The Factory's docs rewritten

Card: https://github.com/danielplan/software-factory-core/issues/1069 (the agreed plan is on it).

## Plan and checks

- [x] `check-docs` hints at a paragraph over 70 words
      (`packages/knowledge-base/test/paragraphs.test.ts`).
- [x] How a page is written: `docs/how-to/maintain-the-knowledge-base.md` and
      the template.
- [x] All pages in `docs/reference/features/factory/` rewritten, each read a
      second time against the old page and the code.
- [x] Twelve questions, written from the code: old pages 8 full and 4 partial,
      new pages 12 full. One reader each (Sonnet), graded by the builder.
- [x] No paragraph over 70 words left in these pages (`npm run check:docs`).
- [x] All 21 diagrams drawn on the Docs page at 390 px, none wider than 375 px
      before fitting. The demo project has no such page, so the Markdown was
      handed to the page in place of its own answer.

## Decisions taken while building

- One hint per page, not per paragraph. Decision records get none.
- `merging.md` passed 1,200 words: cards tested together are on
  `merging-together.md`.
- The stuck and paused pages overlapped: one now holds pauses, one stuck cards.
- Measured GitHub costs and card #393-style stories left out: checked once.

## Reach

`check-docs` output is read by every factory's knowledge check: hints are kept
apart from faults there (`packages/server/src/knowledge-check.ts`).

## Fixed while checking

- Eight statements corrected against the code: the merge is asked once (no
  retry); what a key for trying opens; what a pull request comment does; two
  more ways a card gets stuck; when a passed check runs again; what Mimic's copy
  does not get; when Build here shows; the whole note of a copy that did not start.
- Three statements of the old pages put back: Sprocket sends the agreed answer,
  a session ends with everything it started, the caches are never cleared.
- "the builder" in prose is now "Bolt".

## Later

- `npm run check:docs` at the root runs the installed release, so it shows no
  paragraph hints until the next release; the source command shows them.
