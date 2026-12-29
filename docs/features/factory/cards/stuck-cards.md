# Stuck cards

[Knowledge base](../../../index.md) · [Features](../../index.md) · [The Factory](../factory.md)

**Type:** Reference · Answers: when is a card stuck, what does the board show, and how does the owner answer?

A card is stuck only when a person is needed. It moves to Backlog with the
reason on it and shows in the **Stuck** bar above the board, where you answer
it or close it.

```mermaid
flowchart TD
  A[Bolt cannot go on] --> B[Backlog, in the Stuck bar]
  B -->|You answer| C[To do]
  B -->|Close card| D[Done]
```

## When a card gets stuck

- There is something for you to decide.
- Only a person can do something: a key, a login, an access.
- The [same thing failed three times](stuck-and-paused-cards.md#something-went-wrong).
- The checks stayed red after their rounds of fixing.
- Mimic still finds it broken after sending it back twice.
- A clash with main could not be settled.
- Bolt used all five sessions, or two in a row added nothing.
- The card's branch is open by hand in a folder that is not the factory's, also
  when it was opened after Bolt took the card.
- Its [plan still leaves a decision to you](ready-cards.md).
- [Only Kobble can fix it](ready-cards.md#when-it-is-kobbles): held before Bolt
  takes it.

Something that only waits (a full disk, no internet, the AI's limit) is a
[pause](stuck-and-paused-cards.md), and the card stays in Building. What Bolt
did so far is saved ([working copies](../copies/build-copies.md)).

## What the Stuck bar shows

The bar is there only while a card waits. It says how many wait for you, with
one tile each: its kind, how long it has waited and its title.

| Kind                     | When                                         |
| ------------------------ | -------------------------------------------- |
| Your decision (blue)     | there is something for you to decide         |
| Needs something (amber)  | a key, a login, an access, or a held branch  |
| Could not finish (red)   | it cannot be done, or failed again and again |
| Out of sessions (grey)   | Bolt used its five sessions                  |
| Kobble's to fix (violet) | only Kobble can fix it                       |

A stuck card still in Building or Review is listed too, when Bolt's last word
on it is a stop.

With Bolt switched off, the bar shows the same cards, and you answer them as
usual: the card goes to To do, and Bolt starts it once he is on again.

## When you open a tile

A stop that asks you nothing (a download, a broken install, an error of the
builder) has no answer box: one sentence, **Try again**, and the log behind
**Show details**.

A small popup shows the question, why in a sentence or two, and the rest behind
**Read more**. Then:

- **A ready answer:** a tap sends it. The pick of whoever asked is first, marked
  **Suggested**.
- **Your own words:** write them and press **Send answer**.
- **Let it try again:** for a card out of sessions, one that could not
  finish and offers no answer, or one held as Kobble's.
- **Ask Sprocket:** opens a conversation with Sprocket about the card.
  Once you agree on the words, Sprocket sends your answer.
- **Close card:** choose **Already done** or **Not needed**. The card is closed
  where it is tracked, says which, and moves to Done.
- **Take it back:** for a branch open by hand, only while that folder has
  nothing uncommitted. The folder lets go of the branch and the card moves to
  To do.

An answered card leaves the bar at once. The board shows "Your answer is with
Bolt: …" while Bolt has it. Moving a stuck card to To do yourself also hands it
back.

## For agents

| What      | Where                                                                                                                          |
| --------- | ------------------------------------------------------------------------------------------------------------------------------ |
| The rules | `packages/server/src/extensions/factory/builder/`: `stopping.ts`, `decide.ts` (`stuckOf`), `ask.ts`, `answer.ts`, `by-hand.ts` |
| Controls  | `builder/card-controls.ts` (Take it back, Close card), `board-work.ts` (`answer`)                                              |
| The page  | `packages/dashboard/src/extensions/factory/` (`stuck-bar.tsx`, `stuck-popup.tsx`, `stuck-kind.tsx`, `stuck-close-card.tsx`)    |
| Words     | `packages/dashboard/src/lib/stuck-view.ts` (kind, reason, time)                                                                |

- The card gets the `factory: stuck` label.
- How it looks: [stuck, paused, failed](../../../design/patterns/stuck.md).
- **Tested:** `card-controls.test.ts` (Take it back, Close card),
  `stuck-view.test.ts` and `card-view.test.ts` in the page; with Bolt off,
  `stuck-while-off.test.ts`.

### How a step ends

A step ends with one word (`done`) or a question (`ask`): see [the tools of a
step](card-page.md#the-tools-of-a-step). In a question:

- The first paragraph is the question, the second says why.
- The rest is behind **Read more**.
- A numbered list, if any, is the ready answers, each with one short line.

A problem of the project's or this computer's (a failed install, a program that
did not start) is also reported in the project's Signals.

A problem with Kobble itself goes to Kobble's public
[feedback board](../../everywhere/feedback-board.md) instead, only while sending
Kobble's problems is on. The agent then gives `kobble_title`, `kobble_what` and
`kobble_expected`, in general words. The code is in `builder/problem-signal.ts`.

**Why:** [take back a stuck card](../../../decisions/0071-the-owner-pauses-and-takes-back-cards.md), [Kobble's own problems](../../../decisions/0092-kobbles-own-problems-go-to-kobbles-repo-never-a-signal.md)
