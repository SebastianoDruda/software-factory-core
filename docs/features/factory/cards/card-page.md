# A card's page, and Review

[Knowledge base](../../../index.md) · [Features](../../index.md) · [The Factory](../factory.md)

**Type:** Reference · Answers: what does Kobble read from an agent, what is on a card's page, and what does a card in Review show and offer?

Each card has one page, where Mimic writes what it tried. In Review the card
shows Mimic's word and that page, and offers **Merge**, **Try it** and **Ask for
a change**.

```mermaid
flowchart TD
  B[Bolt builds] --> M[Mimic tries it and writes the page]
  M --> Q{Can it be merged?}
  Q -->|yes| D[Done]
  Q -->|no| R[Review: you decide]
```

When a card merges by itself is on [merging](../merging.md).

## What Kobble reads

Kobble acts on three things from an agent, and does not judge the rest
([decision 0990](../../../decisions/0990-the-factory-guides-and-stuck-only-when-needed.md)):

- **The word a step ends with.** Bolt says `ready` or `nothing to do`. Mimic
  says `works`, `broken` or `needs you`.
- **The marks** on the page, one for each line's result:

  | Mark    | Result           | Means                                                     |
  | ------- | ---------------- | --------------------------------------------------------- |
  | `- [x]` | **Works**        | Mimic saw it work                                         |
  | `- [!]` | **Failed**       | Mimic saw that it doesn't, or not fully, do what it says  |
  | `- [~]` | **Partly tried** | what Mimic saw worked, but not all of it, or it's unclear |
  | `- [ ]` | **Not tried**    | Mimic saw nothing of it                                   |

- **A question** ([stuck cards](stuck-cards.md)).

A card on which nothing was built does not pass as finished
([how](../nothing-untrue-or-lost.md#a-card-with-nothing-built)).

## The tools of a step

Besides its files, commands and the running app, an agent has five tools from
Kobble. They are served on this computer, for that session only.

| Tool       | What it does                                                                                        |
| ---------- | --------------------------------------------------------------------------------------------------- |
| `note`     | Writes the card's page, replacing what it held                                                      |
| `ask`      | Stops and asks a person: the question, and its kind (`decide`, `need`, `cant`)                      |
| `done`     | Ends the step with one word; with `needs you`, also what to read                                    |
| `wait_for` | Comes back when words show on a page, a card (also a demo's) reaches a column or an address answers |
| `app_log`  | Gives the last lines written by the apps the factory started for the step                           |

- [How `wait_for` waits](waiting.md), and when it ends early.
- `done` is never refused over a text.
- A session that ends without `done` or `ask` is asked again in the same
  conversation, twice at most.
- A step starts with its short guide, the card with its conversation, and only
  the facts that apply.
- A project's own build and try-it files replace Kobble's of the same name, or
  add to them ([the skills](../../../built/skills.md)). The team's own way of working always
  wins.

## The page

It has a heading, what is different, pictures, and lines to mark, with details
indented below a line. It is saved on the card's branch.

- Pictures are linked in the pushed commit, so they open where the code lives,
  also with a board kept on this computer. A tap shows one large.
- The page becomes the pull request's description. A card built again gets the
  new page as a comment there.
- GitHub shows `[!]` and `[~]` as plain text, so there such a line starts with
  **Failed:** or **Partly tried:** instead.
- A card that merged by itself keeps its page, so Done shows it too.
- A page where no line works proves nothing: such a card does not merge by
  itself. You can still merge it.
- If Mimic did not write the page, it is asked once. Then the card goes on with
  an empty page.

## In Review

On the board, a card shows Mimic's word and how many lines don't work, by
result: **Needs you**, **2 failed**, **3 partly tried**, **1 not tried**. A
result with none is left out. Each result has its own icon and colour.

| Sign                  | When                                                    |
| --------------------- | ------------------------------------------------------- |
| **Works** (green)     | Mimic says it works; amber if no line on the page works |
| **Needs you** (amber) | with a sentence saying what to decide or look at        |
| **Broken** (red)      | Mimic says it is broken                                 |
| **All 3 tried**       | no word from Mimic, and every line works                |
| the counts alone      | no word from Mimic                                      |

The word alone decides about the merge. With **Needs you** or **Broken** the
card is in the [Your turn bar](stuck-cards.md#what-the-your-turn-bar-shows):
the board then shows only that, and its window has the rest.

Below it are the lines that don't work by name, failed first, and, where Kobble
merges here and the card has no clash, a small **Merge**. In Done, a card with
such lines says how many.

The panel's **Card** tab has a box headed by the word (or **Ready for you to
look**):

- **Merge** merges the pull request. For **Needs you** and **Broken** it asks
  first, and you choose **Merge anyway**.
- **Try it** runs the card's version in a copy ([Try it](../checks/try-it.md)).
- **Run the checks** shows while lines are open; Mimic tries only those, here
  ([Run the checks](../checks/run-the-checks.md)).
- **Ask for a change** opens a field. **Send it back** puts the card in To do
  with your words, and it is built again on the same branch and pull request.

A comment on the pull request does not send the card back; Bolt reads it when
it next works on the card. While a card is being
merged, a change is refused: press **Stop** first.

Below the box is the page as written, then its lines in the groups **Failed**,
**Partly tried**, **Not tried** and **Works**; a line opens what is under it. If a phone app was tried without a
[simulator](../checks/phone-simulator.md), the page says so.

## For agents

| What                        | Where (`packages/server/src/extensions/factory/`)                                                                        |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Reading and saving the page | `builder/page.ts`, `builder/page-file.ts`                                                                                |
| The tools of a step         | `builder/step-tools.ts`                                                                                                  |
| The first message           | `builder/first-message.ts`, `builder/step-message.ts`                                                                    |
| Mimic's turn                | `builder/try-step.ts`                                                                                                    |
| The word on the card's note | `builder/review-note.ts`                                                                                                 |
| Opening the pull request    | `builder/hand-over.ts`, `builder/pull-requests.ts`                                                                       |
| Merge and Ask for a change  | `merge-routes.ts`, `factory-card.ts`                                                                                     |
| The page in the app         | `packages/dashboard/src/extensions/factory/`: `review-box.tsx`, `page-view.tsx`, `verdict-sign.ts`, `lib/result-look.ts` |

- The page is `factory/runs/issue-N.md`; its pictures lie beside it, named
  `issue-N-<what>.png`.
- The page and the word ride on the card's review-ready or merged note as a
  hidden mark, so every computer shows them. A card from before pages shows its
  old proof list, or its lines not proven, as lines that work or were not tried,
  and so does a card from before the four results.
- The server refuses a merge of a `needs you` or `broken` card without
  `anyway`.

Checked by tests: `card-page.test.ts`, `step-tools.test.ts` and
`merge-button.test.ts` in `packages/server/test/`, and `verdict-sign.test.ts` in
the dashboard.

The team's own way of working is `docs/our-way.md` in `factory/build/` or
`factory/try-it/`.
