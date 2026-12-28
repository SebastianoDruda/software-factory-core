# Bolt, the builder

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Features](../index.md) · [The Factory](factory.md)

**Type:** Reference · Answers: how does Bolt work the cards in To do, and how do two factories share a board?

**Bolt** takes the cards in **To do** and builds them, one at a time, or up to
five when the team raises **Cards at once** (Settings › AI models). Two
factories can watch one board: each card is built by only one of them.

```mermaid
flowchart TD
  A[To do] --> B[Build]
  B --> C[Quick check]
  C --> D[Mimic tries it]
  D --> E[Review]
  D --> F[Done]
```

## What Bolt takes

Each card gets a copy of its own next to the project. A card in To do waits:

- while its hand-off is not finished ([the
  hand-off](../planning/hand-off.md#the-hand-off));
- while a card it depends on is open;
- while it is **Planned**.

A card you moved to **Building** yourself is yours: Bolt leaves it alone.

## How a card is built

Bolt walks the card's build line, the one **How it builds** shows: the default
line, or the team's line its label chooses. The line as drawn is all Bolt does.
The steps: [the build line](build-line.md).

While Bolt works a card, its steps share one conversation, told each step's short page and the card
([what Kobble reads](cards/card-page.md)). Mimic keeps a conversation of its
own.

A step's first message holds its card's title, text and conversation, and says
that this is all of the card. So a build goes on when the agent cannot reach
GitHub to read it. Another card it cannot read stops it with a question (Mimic
ends with **Needs you**), unless its own card makes clear that the other one is
only background: then it goes on and says on the card's page what it could not
read.

Each new conversation hears the go-ahead first:

- The card is your approved request, reviewed in its pull request. This covers
  changes it asks for to tests, checks or git hooks.
- When a step needs something only a person can allow or do, the agent asks on
  the card instead of working around it.

## When a card cannot go on

| What happens                              | What the card does                                                                                 |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------- |
| A step asks, or its rounds are used up    | Stops in Backlog, stuck ([stuck cards](factory.md#stuck-cards))                                    |
| **Merge** cannot merge it after its tries | Waits in Review                                                                                    |
| Something goes wrong in a step            | Pauses and tries again; the third time, stuck ([more](cards/stuck-and-paused-cards.md))            |
| Claude's usage limit is reached           | Waits where it is; no other card starts until the limit resets, then the factory carries on itself |
| GitHub answers late or fails              | Tries again, then pauses ten minutes, never stuck ([when GitHub hiccups](github-hiccups.md))       |
| You press **Pause**                       | Waits for **Resume** ([stuck and paused cards](cards/stuck-and-paused-cards.md))                   |

## When a card is in Review

To have it changed, press **Ask for a change** in its panel and say what
should be different. The card goes back to To do. Bolt walks the line again on
the same branch and updates the same pull request.

A comment written on the pull request starts nothing.

## When someone works on the card by hand

Bolt does not take a branch from a copy that is not the factory's. It says so
once on the card, naming the folder, and the card waits in the **Stuck** bar.

## When two factories watch one board

For example the team's computer and yours:

- The factory that claims a card first builds it. The other leaves it and
  writes nothing on it.
- To move a card to your computer: [taking over a
  card](cards/taking-over-a-card.md).
- The factory that has a card assigns its account to it, so GitHub's board
  shows who builds it. It takes the account off once the card leaves Building.
- In Kobble, a started card says which computer it is on, and its panel shows
  the account, or "This computer".

## For agents

| What                    | Where                                                                                                      |
| ----------------------- | ---------------------------------------------------------------------------------------------------------- |
| The line, walked        | `packages/server/src/extensions/factory/builder/`: `walk.ts`, `build-line.ts`, `try-step.ts`, `jobs.ts`    |
| The board's rules       | `builder/decide.ts`, `board-work.ts`                                                                       |
| Reading cards           | `readingCards` in `builder/first-message.ts`                                                               |
| The go-ahead            | `goAhead` in `builder/prompts.ts`                                                                          |
| Claims and who builds   | `builder/claims.ts` (a git ref on origin), `claim.ts`, `who-builds.ts`; on the page `factory/built-by.tsx` |
| A branch held elsewhere | `packages/core/src/copies/free-branch.ts`, `builder/by-hand.ts`                                            |
| Ask for a change        | `POST /api/kobble/factory/change` (`extensions/factory/back-to-todo.ts`)                                   |

- The claim is a git ref that only one factory can make. The "started" note
  also carries the factory's name
  (`<!-- software-factory:builder <id> -->`, kept in `builder-id` beside the
  working copies), so no other factory resumes the card.
- A card in Building is Bolt's own only when its start is the factory's
  last word on it.
- The usage limit's pause holds from the moment the job stops, before its note
  is written.
- A job that ended while the board was being read is not taken again on that
  reading: the next one sees the card as it is.
- The notes on each card also tell how long it was at work. Explorations
  estimates a hand-off from the last built cards ([the
  hand-off](../planning/hand-off.md#the-hand-off)).
