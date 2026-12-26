# Card 1067: the docs in folders, with overviews written from the pages

Card: https://github.com/danielplan/software-factory-core/issues/1067

## Where it stands

**Done and committed:** overviews in
`packages/knowledge-base/src/overviews.ts` (the check, `--write`, bringing main
in, the size check), lessons in folders below `lessons/` keep both sides of a
clash, the private-notes guide. Tests: `overviews.test.ts`,
`main-merge.test.ts`.

**Not committed:** the move of the pages. It was made and passed `check-docs`,
but the commit hook refused it: the pinned release's `check-size` judges a moved
page as a new one, so five pages that were already over 1,200 words are refused
(setup, factory, explorations, prototypes, and the lesson building-the-page).
Waiting for the owner's answer on the card.

**Next:** after the answer, make the move again with the script kept in this
copy's scratch folder (`move.py`, then `writeOverviews("docs")`). On another
computer, write it again from the card's list and the decisions below.

## Decisions for the move

- New since the plan's list: what-must-always-work to factory/, phone-simulator
  to factory/checks/, new-products and shared-memory to everywhere/.
- No `Answers:` line is changed: today's short lines in the features list are
  fragments, not questions, and the card says the text stays.
- `scripts/verify-all.mjs` checks docs with
  `node packages/server/bin/software-factory.ts check-docs`: the pinned release
  does not know overviews, nor does its `--write`.
- Also: how-to/maintain-the-knowledge-base (which folder), the knowledge base's
  feature page, decision 1067, a lesson on the repository's own command (drafts
  in the scratch folder).
- `factory/kobble/` (Kobble's own records) is not rewritten.
- Compared after the move: 140 pages moved, only links and paths differed.
