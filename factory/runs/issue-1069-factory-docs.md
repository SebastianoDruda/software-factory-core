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
