# Ready cards

[Knowledge base](../../../index.md) · [Features](../../index.md) · [The Factory](../factory.md)

**Type:** Reference · Answers: when does a card go to Ready, and what happens to a plan that still leaves a decision to the owner, or that only Kobble can fix?

A card goes to **To do** (the command line calls it ready) only when Bolt can
finish it. Two things hold it in Backlog, stuck: a decision left to the owner,
with the question on it, and a problem only Kobble can fix.

```mermaid
flowchart TD
  A[On its way to To do] --> K{Only Kobble can fix it?}
  K -->|Yes| E[Backlog, stuck, reported to Kobble]
  E -->|Let it try again| C[To do]
  K -->|No| B{Decision left to the owner?}
  B -->|No| C
  B -->|Yes| D[Backlog, stuck, with the question]
  D -->|You answer| C
```

## When the plan is checked

The check runs once for each card. Where a plan is agreed, it asks both
questions:

- **`software-factory card agree`**, in a terminal.
- **Sending an exploration to be built**, with its button or by Doodle, for the
  card or for each part of a split.

In **Signals**, sending a ticket or a signal to be built (by tap, by Sprocket
or by itself) asks only whether it is Kobble's. So a hand-off takes a few
seconds longer. A card moved to To do by hand is not checked, nor are signals
added to a card that is there already.

It looks for what is still yours to decide: a step where the owner chooses, an
open point that blocks the build, a question to you, a choice the plan leaves
open. A detail Bolt can decide and cheaply change later is not one, nor is a
choice the plan already made.

A plan that says which of the Expert's points are left to Bolt (you pressed
**Let Bolt decide**, or sent it with a point open) is not asked for decisions of
yours; it is still asked whose it is.

## When it is Kobble's

A problem is Kobble's when only changing Kobble itself can fix it: its steps,
tools, checks or pages, which come in a package the project installs. What the
project can change (its code, settings, hooks or guides) stays the project's,
and so does a case the check is unsure of.

- The card never enters the line. It waits in Backlog and shows in the
  **Stuck** bar as **Kobble's to fix**, with what Kobble did.
- While [sending Kobble's problems](../../everywhere/feedback-board.md) is on,
  it is posted to Kobble's board and the card links the post.
- When nothing was sent (the switch is off, or the board did not answer), the
  card says so and shows the words; **Ask Sprocket** sends them.
- **Let it try again** builds it anyway; **Close card** drops it. It is never
  closed by itself, so a wrong judgement loses nothing.
- A card that came from a ticket is said so on Signals too, and not that
  [Bolt has it](../../signals/sieve.md): the ticket keeps `held` with what
  became of it, shown only while the card waits.

In Kobble's own repository these cards are the work, and are not held.

## When a decision is left

- The plan is written into the card as usual.
- The question goes on the card, and it shows in the **Stuck** bar as
  **Your decision** ([stuck cards](stuck-cards.md)).
- Sending an answer there moves the card to To do. So does moving it there
  yourself. The plan is not checked again.

`card agree` says so in its answer. Doodle says which card waits and why; the
other parts of a split go to To do as usual, each waiting for the one before.

## When the check cannot answer

The card goes to To do: planning never stops because of the check. This happens
without Claude Code, when the run fails, or when the answer is unclear. Bolt is
then the second guard and asks when only you can decide.

## For agents

| What                  | Where                                                                                                              |
| --------------------- | ------------------------------------------------------------------------------------------------------------------ |
| The check and holding | `packages/server/src/cards/readiness.ts` (`readyCheck`, `toBuild`); `feedback/sender.ts` sends                     |
| `card agree`          | `packages/server/src/cards/verbs.ts`; Claude Code is passed in by `packages/server/bin/command.ts`                 |
| Signals' hand-off     | `extensions/signals/hand-off.ts`, `actions.ts` (`fixSignals`), `wiring.ts` (`kobblesHeld`)                         |
| The hand-off          | `extensions/explorations/hand-off-cards.ts` (`finishedCards`), `split.ts`, `hand-off-result.ts` (what Doodle says) |
| Let Bolt decide       | `extensions/explorations/expert-state.ts` writes the words (`LEFT_TO_BOLT`) that skip the check                    |

- The check is Claude Code with no tools. It reads meaning, not words, and only
  its last line counts: `READY`, `OWNER: <question>` or `KOBBLE: <JSON of title,
what, expected>`.
- The hand-off leaves a card Bolt already took where it is.
- The question is a factory note of kind `question` with the hidden ask block,
  and the card gets the `factory: stuck` label. A card held as Kobble's has a
  note of kind `kobbles` with a `factory_problem` finish marked `held`, and
  Kobble's log says `card.held`.
- Bolt's own stop is words in its guide (the `build` page), not code.
- **Tested** (`readiness.test.ts`): `card agree` with and without a decision,
  an unreadable answer, the last line only, a hand-off, a card already taken.
  `kobble-cards.test.ts`: Kobble's cards from each way in, with a pretend check
  and board.
- **Not tested:** the real Claude Code's judgement of real plans.

**Why:** [the lesson on the check](../../../lessons/factory/ready-cards.md)
