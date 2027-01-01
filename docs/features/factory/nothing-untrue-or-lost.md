# What a change makes untrue, and nothing left over is lost

[Knowledge base](../../index.md) · [Features](../index.md) · [The Factory](factory.md)

**Type:** Reference · Answers: which pages does a change concern, what keeps made-up things out of the product, and what happens to what a card leaves open?

Why: [decision 1106](../../decisions/1106-pages-that-name-what-changed.md).

## The pages a change concerns

Build and Mimic are told the pages that name a file the branch changed, at
most ten, closest first, to correct what is no longer true. Before Build has
changed anything, it is told to ask with `npx software-factory check-docs
--changed`, which also serves work done outside the factory
(`packages/server/src/pages-named.ts`, `builder/pages-fact.ts`).

A page names a file by writing its path in backticks, as the docs check reads
it (`packages/knowledge-base/src/naming.ts`):

- Docs, blueprints, guides and the shared memory count. Runs, sources,
  decisions, explorations, change logs and the agents' own skills do not.
- A named folder counts only when it lies three folders deep in its project
  and the change touched at least a quarter of its files.
- Changed pages, run files and lock files are not looked up.
- A moved or deleted file is looked up by its old name too.

A file written without a folder (`start.mjs`) counts when the nearest one of
that name (beside the page, in its project, at the root) changed; not
`package.json` or `tsconfig.json`, which every project has.

A page that names no file is not found.

## Nothing made up ships as real

A prototype writes `prototype-only` beside what it makes up in the product's
own code. **All tests** fails while a code file the branch changed holds the
marker, outside prototype, demo and test folders (`builder/made-up.ts`).
Build is told the same, and Mimic opens again what was saved, on the real
backend, and tries a new way to see or send people's data as somebody who may
not.

## A card with nothing built

- **A question is final.** After `ask`, a later `done` in the same session is
  turned down, in every agent step, and the card waits with the question.
- **`ready` needs something built.** When the branch holds no change (the
  card's own page and pictures don't count), Bolt is told once, in the same
  conversation, to say `nothing to do`, to `ask`, or to build what is missing.
  If it says `ready` again with nothing built, the card waits with a question
  that shows what Bolt wrote, and your answer starts Build again.

## A card with parts still to do

Build ends with `ready` and `still_to_do` while part of the card is not built.
The card then stays open (`packages/server/src/cards/part-left.ts`):

- What is left is a note on the card, and its pull request says `Part of #N`
  in place of `Closes #N`.
- Once merged, the card waits in **Backlog**, not Done. Moved to **To do**, it
  is built again on its branch, with a new pull request.
- A later round that builds the rest writes the closing line again.
- Mimic is told what is left, so its page asks for no new card for it.

## What is noticed beside a card

Build and Mimic make a card (`card new … --found-while N`) for a fault they
notice and do not fix, after looking whether there is one: three at most on a
card, never a wish or a matter of taste.

A board kept on this computer is in the project's folder and left out of git,
so a copy has none of it. A card command run in a copy uses the project's
board (`packages/server/src/cards/project-board.ts`).

## Promises as tests

The kits' rules ask a backend to try every route that gives out or changes
people's data as a member who may not, and a web app with a security policy
and a privacy text to check that each outside address the policy allows is
named in the text (`packages/kits/rules/`).

## Checked

`packages/knowledge-base/test/naming.test.ts`,
`packages/server/test/pages-named.test.ts`, `made-up.test.ts`,
`builder-part-left.test.ts`, `card-in-copy.test.ts`. A real Bolt and Mimic on five tiny made-up
projects, three runs each, caught every mistake with these words, and every
comparable one without them too: projects that small show no difference. Not
tried: large projects.
