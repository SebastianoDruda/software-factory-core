# The Factory's cards and their panel

[Knowledge base](../../../../index.md) · [Reference](../../../index.md) · [Features](../../index.md) · [The Factory](../factory.md)

**Type:** Reference · Answers: what does a card on the Factory board show, where are the settings, and what is in a card's side panel?

A card on the board shows its number, type and title, plus a little more when
something special is going on. A click opens its side panel, with the tabs
**Live**, **Card** and **Activity**. Bolt's settings on the board sit at
the column heads.

## On the board

The type is a small coloured icon; its name shows on hover. The column names the
stage, so a plain card says nothing else.

| When                                | The card also shows                                                                             |
| ----------------------------------- | ----------------------------------------------------------------------------------------------- |
| In Building                         | a [status sign](building-status.md) at the top right                                            |
| Started, in To do or Building       | [on which computer](building-status.md#on-the-card)                                             |
| This computer builds it             | a blue edge and Bolt, saying what he does now                                                   |
| Mimic tries it                      | **Mimic is trying it**                                                                          |
| It is paused                        | why, and when it carries on                                                                     |
| In Review                           | Mimic's word, what was not tried and often a small **Merge** ([Review](card-page.md#in-review)) |
| In Done, with lines not tried       | how many                                                                                        |
| Its pull request clashes, in Review | **Clashes with main** with **Resolve** and **Merge**, and a red border                          |
| It is being merged                  | where the [merge](../merging.md) is                                                             |
| You answered its question           | "Your answer is with Bolt: …" (not in Review)                                                   |
| In To do, waiting for other cards   | "Waits for #883"                                                                                |

When there is no sign of a build, the same corner can say **Clash**, **Hint
sent**, **Waiting** (for the new Kobble) or **Not finished** (its hand-off
stopped halfway). Small marks beside the number say **auto-fix** or **recurring**.

The pull request is linked in the panel only. Animations run only when motion is
allowed.

## Columns and their settings

Each column head has an icon, a name and a count.

- **How it builds** is at the head of Building ([the dialog](../how-it-builds.md)).
- The **Auto-merge** switch is at the head of Review ([merging](../merging.md)).
- To do can be [put in order](to-do-order.md), and shows
  [Planned cards](planned-cards.md) above its own.
- Done shows its six newest cards, and **Show all** for the rest.

Bolt's own switch is at the top of [the page](../factory.md).

## The panel

The head has the number, the type (click to change it: Bug, Feature,
Improvement), the status sign, **Open on GitHub** (or the board's own site), a
**More** menu and close. **Esc** or a click beside the panel closes it too.

The **More** menu has:

- **Build next**, for a card in To do ([order](to-do-order.md)).
- **Delete card**, then **Delete** to confirm: the card is closed as not planned.
  It is greyed out while the card is in Building.

### Live

There only while an agent works on the card, and then the panel opens on it:

- the stage line;
- "Bolt is working on it", or "Mimic is trying it";
- the agent's steps as they happen ([live steps](live-steps.md));
- **Pause**, and **See where it is on the line**.

### The stage line

It shows the steps of the line this card runs on. Done steps are ticked, the
current one is lit with its name, and the others show their name on hover. One
sentence below says what the step does, and which session when there are several.

- A step the card went back to is current again.
- While a fixer works (**Resolve conflicts**, **Fix the checks**), the step
  beside it is lit under the fixer's name.
- A team's own step keeps the name the team gave it.
- A card that asks, is paused, held or stuck shows the line on the **Card** tab,
  lit where it stopped, with what happens next.
- A card built on another computer adds where it is and its last sign of life.

### Card

From top to bottom, each only when there is something to say:

1. The stage line, when no agent works here.
2. One status line, such as "Building, session 2 of 5" or "Waiting for your
   answer". On a building card, also **Pause**, **Resume** and **Back to To do**,
   or **Carry on now** ([pausing](stuck-and-paused-cards.md)), and **Build
   here** ([taking over](taking-over-a-card.md)).
3. **Needs you**: the question, with suggested answers, a box for your own,
   **Send answer** and **Talk it through**.
4. In Review, the box with **Merge**, **Try it** and **Ask for a change**. While
   the card is being merged, where the merge is, instead.
5. [The card's page](card-page.md).
6. **What it asks for**, with **The agreed plan** folded away.
7. The exploration it came from, its line and whose factory builds it.
8. The pull request.
9. What [looking back](../looking-back.md) found.

The question also waits in an amber box above the columns, answered the same way
([the Factory](../factory.md)).

### Activity

The card's history, day by day. A note from the factory is one short line with an
icon; a person's words are a bubble with their name. **See what it's doing**
opens the agent's steps, **Step times**
[how long each step took](../factory-history.md). In Review with an open pull request, **Ask for a change**
stays at the foot. Only a copy that did not start shows the whole note.

## For agents

Everything below is in `packages/dashboard/src/extensions/factory/`.

| What                  | Where                                                                                      |
| --------------------- | ------------------------------------------------------------------------------------------ |
| The card and its chip | `board-card.tsx`, `status-sign.tsx`, `card-chip.ts`, `card-review.tsx`, `conflict-box.tsx` |
| The column heads      | `board-column.tsx`, `auto-merge.tsx`                                                       |
| The panel             | `card-panel.tsx`, `panel-tabs.tsx`, `panel-live.tsx`, `panel-card.tsx`, `card-menu.tsx`    |
| The stage line        | `stage-row.tsx`, `stage-line.ts`, `step-names.ts`                                          |
| Status and note lines | `card-view.ts`                                                                             |
| The question box      | `waiting-card.tsx`                                                                         |

- The status line and note lines come from the factory's notes on the card
  (`note` on each message of the card's read) and the board's column.
- The panel keeps to one small heading per part and few text styles.

Checked by tests:

- the chip a card gets, its step and minutes (`card-chip.test.ts`);
- the stage line, including a step gone back to, steps left out, a team's step, a
  fixer and a stopped card (`stage-line.test.ts`);
- the steps' words in every language (`step-names.test.ts`, `i18n.test.ts`);
- which tab opens (`panel-tab.test.ts`), the status and note lines
  (`card-view.test.ts`) and the held position of Bolt's switch
  (`held-switch.test.ts`).

Looked at by eye in a browser: the board's hard cases, the panel's tabs and a
suggested answer sending once.
