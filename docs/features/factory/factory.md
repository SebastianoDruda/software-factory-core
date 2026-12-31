# The Factory

[Knowledge base](../../index.md) · [Features](../index.md)

**Type:** Reference · Answers: what does the Factory board show, and what happens when a card is stuck?

The **Factory** page shows the team's agreed work in four columns: **To do**,
**Building**, **Review** and **Done**. A card that cannot go on without you
shows in the red **Your turn** bar above them.

```mermaid
flowchart TD
  A[To do] --> B[Building]
  B --> C[Review]
  C --> D[Done]
  B --> D
  B --> E[Stuck]
  E -->|you answer| A
```

## What the columns hold

- Putting a card in **To do** is the go-ahead. There is no planning stage
  ([decision 0002](../../decisions/0002-no-planning-stage.md)).
- **Planned** cards wait above To do until you press **Let in**:
  [planned cards](cards/planned-cards.md).
- An open card in the board's Backlog, or in no column, is not agreed work: it
  is a [signal](../signals/signals.md). A stuck card and an unfinished
  hand-off are not.
- A board card is quiet: its number, type and title, and a small chip only for
  a special case. A tap opens its panel: [cards and their
  panel](cards/factory-cards.md).

## Stuck cards

A card is stuck when there is something for you to decide or grant, the same
thing failed three times, or Bolt has used up the sessions or fixing rounds. It
shows in the **Your turn** bar: [stuck cards](cards/stuck-cards.md).

A question on a card that is not marked stuck shows in the same bar, and in the card's panel under **Needs you**:

- A tap on a suggested answer sends it at once. Your own answer goes with
  **Send answer**.
- The answer is posted on the card, as if written on GitHub.
- **Talk it through** opens the question as an exploration.

Why it is one bar, and a report instead of a question: [decision
1574](../../decisions/1574-a-waiting-card-is-a-report.md).

## Keys a product needs

A product may need a key only you can get. Bolt names it, builds with a
stand-in and carries on. The key shows above the columns under **Needs setup**:
[keys a product needs](factory-keys.md).

## The buttons at the top

- **Bolt** is one small pill with a switch: "Takes cards from To do", or
  "Building 1 card". Switched off, his face is faded with "zz", and the pill
  says "Bolt is not working, so cards in To do wait".
- **Read it again** is the icon beside it.
- A board on GitHub or Jira has **Open on GitHub** (or Jira). A board kept on
  this computer has none: this page is the board.

## The board on screen

The page reads the board again whenever the factory has. The last board stays
on screen while the next one comes in, and only what changed is drawn again.
When a read fails, a quiet note says "Could not read the board just now.
Showing the last one."

Without a board the page says "No board is connected yet." and offers
**Connect a board**. A new connection counts at once, with no restart.

## Where to go next

- [Bolt, the builder](builder.md): how Bolt works the cards.
- [How it builds](how-it-builds.md): the steps a card walks.
- [Bolt's checks](checks/factory-checks.md): how tests run, and what a
  refused push says.
- [A red card](red-cards.md): mended beside the merge line.
- [When a merge stops](merge-stops.md): what the card says, and what helps.
- [Merging](merging.md): by **Merge**, or by itself when **Auto-merge** is on
  and Mimic says it works.
- [Reading the board](board-reading.md): how often, and at what cost.

## For agents

| What              | Where                                                                                                                                                      |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The extension     | `packages/server/src/extensions/factory/` (`index.ts`, `factory-view.ts`, `card-look.ts`)                                                                  |
| Bolt              | `packages/server/src/extensions/factory/builder/`: `decide.ts` (the rules), `sessions.ts`, `checks.ts`, `branches.ts` (`publishBranch`), `step-tools.ts`   |
| The page          | `packages/dashboard/src/extensions/factory/` (`factory-page.tsx`, `turn-bar.tsx`, `setup-keys.tsx`, `card-panel.tsx`, `card-history.tsx`, `card-view.ts`) |
| The agents' pages | `packages/skills/skills/build/`, `packages/skills/skills/try-it/`                                                                                          |
| The piece of work | `packages/core/src/work/work.ts`: a card's stage, checks and history                                                                                       |

- Bolt moves a card in no column to Backlog only once two reads in a row
  find it there: a card just made gets its column a moment later
  (`builder/unplaced.ts`).
- The board connects once `board.json` and the company file both name it
  (`builder/connect-work.ts`).
- Bolt's switch holds the position you asked for until the board confirms it,
  four seconds at most (`held-switch.ts`).

**Checked by tests:**

- Bolt's rules (`builder.test.ts`, `board-rules.test.ts`);
- branches and pushes through the hooks (`branches.test.ts`);
- sessions and the usage limit, stuck cards and answers, the card look;
- the panel's status and note lines (`card-view.test.ts`), the kobolds' calm
  words (`meet-view.test.ts`);
- the board's place (`board-place.test.ts`) and a board connecting without a
  restart (`builder-github.test.ts`);
- the last board kept and unchanged cards keeping their identity
  (`keep-reads.test.ts`);
- a product's keys saved and shown only as set (`product-keys.test.ts`,
  `setup.test.ts`);
- a board and code host on this computer only (`local-add-on.test.ts`).

**Not tried by a test:** the Needs setup popup in a browser, and that an
unchanged card or column is not drawn again.

**Not built:** reading Jira's cards, and a code host on the internet other than
GitHub.
