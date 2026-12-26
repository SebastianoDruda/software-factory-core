# The Factory

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Features](../index.md)

**Type:** Reference · Answers: how do the Factory board and its builder work, from a card in To do to a pull request, and what happens when the builder is stuck?

## What it does

The Factory page (`/factory`) shows the agreed work on the team's board, as the
builder last read it, in four columns: To do, Building (the board's In
progress), Review and Done. A card in **To do** is the go-ahead: there is no
planning stage ([decision 0002](../../../decisions/0002-no-planning-stage.md)).
The board's Backlog is not agreed work: its open cards are
[signals](../signals/signals.md), and so is an open card in no column once two reads in
a row find it so (a card just made is added to the board a
moment before its column is set; `builder/unplaced.ts`). The cards that wait
for a person show in the **Stuck** bar above the columns, and the keys the products need from the owner in **Needs
setup** (below). The builder is one small pill at the top: Bolt's face, his
name with what he does ("Building 1 card") and the switch, which answers at
once and holds the asked position until the board confirms it (4 seconds
at most); off, his face is faded with "zz" and it says "Cards in To do wait".
**Read it again** is an icon beside it.

The board is read again each time the factory reads it on GitHub, and the
page keeps the last board on screen while the next comes in: no blank
moment, no board removed and drawn again. Only what changed is drawn again:
a card or column with the same content stays as it is (its hover, its open
panel, no rise-in again). When a read fails the old board stays and a small
quiet note says so; it clears on the next good read.

**Planned** cards wait above To do until **Let in**: see
[planned cards](cards/planned-cards.md).

A board card is quiet: its number, the type as a small icon, its title, and
a small chip only for a special case ([cards and their panel](cards/factory-cards.md)).
The page's words follow the connected board: a board on GitHub (or Jira)
has **Open on GitHub** in the header and on each card's panel; a board kept
on this computer has none, since this page is the board
(`lib/board-place.ts`). Without a board the page says "No board is connected
yet" and leads to connecting one. Connecting a board takes effect at once:
the builder reads it as soon as both board.json and the company file name it
(`builder/connect-work.ts`), with no restart.

A card opens in a side panel with three tabs, Live, Card and Activity: [cards
and their panel](cards/factory-cards.md).

A card's question is answered the same way in the panel and in the box above
the columns (`AskForm`): picking a suggested answer sends it at once (the
others dim until it is on the card), an own answer uses the box and Send. The
answer is posted on the card as if written on GitHub, and the question leaves
both. The box's head is one line (number,
title, **Open card**, which opens the panel).

Merging a card's work into main, by **Merge** or by itself once its checks
pass: [Merging](merging.md).

Each on a page of its own: [How it builds](how-it-builds.md),
[the builder](builder.md) and [reading the board](board-reading.md).

## The checks

How the checks run, one at a time and again after a fix, and what a refused
push says: [the builder's checks](checks/factory-checks.md).

## Stuck cards

A card waits for a person only when there is something to decide or to grant,
the same thing failed three times or the sessions are used up: it shows in the
**Stuck** bar above the columns ([stuck cards](cards/stuck-cards.md)).

## Keys a product needs

A product may need a key only its owner can get: the builder names it, builds
with a stand-in and carries on, and the key shows above the columns under
**Needs setup**: [keys a product needs](factory-keys.md).

## Where it lives

| Part              | Where                                                                                                                                                      |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The extension     | `packages/server/src/extensions/factory/` (`index.ts`, `factory-view.ts`, `card-look.ts`)                                                                  |
| The builder       | `packages/server/src/extensions/factory/builder/`: `decide.ts` (the rules), `sessions.ts`, `checks.ts`, `branches.ts` (`publishBranch`), `step-tools.ts`   |
| The page          | `packages/dashboard/src/extensions/factory/` (`factory-page.tsx`, `stuck-bar.tsx`, `setup-keys.tsx`, `card-panel.tsx`, `card-history.tsx`, `card-view.ts`) |
| The agents' pages | `packages/skills/skills/build/`, `packages/skills/skills/try-it/`                                                                                          |
| The piece of work | `packages/core/src/work/work.ts`: a card's stage, checks and history                                                                                       |

## Checked and not checked

Checked by tests: the builder's rules (`builder.test.ts`, `board-rules.test.ts`),
branches and pushes through the hooks (`branches.test.ts`), sessions and the
usage limit, stuck cards and answers, the card look, the panel's status and
note lines (`card-view.test.ts`), the kobolds' calm words
(`meet-view.test.ts`), the board's place (`board-place.test.ts`) and a
board connecting without a restart (`builder-github.test.ts`), the last board
kept while the next is read, kept when a read fails, and unchanged cards keeping
their identity (`keep-reads.test.ts` in the page), a product's
keys saved and shown only as set (`product-keys.test.ts` and `setup.test.ts` in the server).
Not tried by a test: the Needs setup popup in a browser, and that `memo` on a
card or column stops its drawing again (the tests have no browser DOM). Not built: reading
Jira's cards; a code host on the internet other than GitHub. A board and
code host on this computer only (`local-add-on.test.ts`).
