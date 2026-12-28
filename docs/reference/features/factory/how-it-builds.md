# How it builds: the build line's dialog

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Features](../index.md) · [The Factory](factory.md)

**Type:** Reference · Answers: what does How it builds show of the line a card walks, and of its last runs?

**How it builds**, at the head of Building, draws [the build line](build-line.md):
each step, who does it and where it goes. It also shows how past runs went.

## The drawing

It reads left to right in five phases: Prepare, Build, Verify, Test and Hand
over.

| You see              | It means                                           |
| -------------------- | -------------------------------------------------- |
| A round step         | An agent: Claude Code following a skill            |
| A square step        | The runner: Kobble's own code                      |
| A diamond            | A decision: **Can it be merged?**                  |
| A step under another | A fixer: **Resolve conflicts**, **Fix the checks** |
| A red dashed arrow   | What a failure does                                |
| A hand               | The step can stop and ask you                      |

A card ends in Review or Done. With **Auto-merge** off, the drawing shows that
only your **Merge** takes a card to Done.

When the team has [lines of its own](build-line.md#the-teams-own-lines), you
choose which to see: **Every card** or one of them.

## When you tap a step

- what it does, who does it and which extension added it;
- the skill it follows, every page as shipped with the one to read marked, and
  its tools;
- where it goes, its limit, what Kobble does itself and the code behind it;
- on **Can it be merged?**, the **Auto-merge** switch.

## Past runs

| Choose                     | You see                                                         |
| -------------------------- | --------------------------------------------------------------- |
| **The line**               | The drawing alone.                                              |
| **Run of #N**              | A card's last run: each step passed, failed, stopped or on now. |
| **Failures, last 10 runs** | In how many of those runs each step failed or stopped.          |
| **History**                | Runs you can filter ([factory history](factory-history.md)).    |

**Run of #N** is there when you come from a card, by **See where it is on the
line**. A card's **Step times** opens **History**, with how long
each step took.

## For agents

| What                         | Where                                                               |
| ---------------------------- | ------------------------------------------------------------------- |
| The dialog (`/factory/flow`) | `packages/dashboard/src/extensions/factory/flow-dialog.tsx`         |
| Where steps and arrows go    | `packages/dashboard/src/extensions/factory/flow-layout.ts`          |
| The steps, as data           | `packages/server/src/extensions/factory/flow-steps.ts`              |
| Their shape and order        | `packages/core/src/extensions/flow-step.ts` and `flow.ts` beside it |
| The runs                     | `packages/server/src/extensions/factory/builder/build-runs.ts`      |

- Extensions declare steps as `flow`. Today only the Factory declares any.
- The runs are kept in `build-runs.json` next to the working copies, on this
  computer for 30 days, and read from `GET /api/kobble/factory/runs`.

Tests: `flow-drawing.test.ts` and `flow-view.test.ts` in
`packages/server/test/`, `flow-layout.test.ts` in `packages/dashboard/test/`.
