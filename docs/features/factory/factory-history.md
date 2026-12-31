# Stuck cards and run history

[Knowledge base](../../index.md) · [Features](../index.md)

**Type:** Reference · Answers: how can I see why a card stopped, what the runs before did, and where their time went?

A card that stopped and needs you shows under **Your turn**. **History**, under
**How it builds**, lists what ran on this computer in the last 30 days, step by
step.

## What Stuck says

| The card says        | It means                                              |
| -------------------- | ----------------------------------------------------- |
| **Your decision**    | A question only you can decide                        |
| **Needs something**  | Something only you can give, such as a key or a login |
| **Could not finish** | The same thing could not be done, or setup failed     |
| **Out of sessions**  | It used its sessions and is not finished              |
| **Kobble's to fix**  | Only Kobble can fix it, so it was not built           |

The card keeps its work.

## Looking through History

Filter by **Card**, **Step**, **From**, **Before** and **Reason**, then press
**Apply**. The summary counts, for each reason, the runs and the cards. Press a
reason to see its runs.

Each run shows:

- its attempt number, and a link to the earlier attempt;
- why the earlier attempt waited or stopped, and what let this one go on (your
  answer, a requested retry, a pause that ended, a tool that works again, or an
  automatic retry);
- which steps recovered;
- how each step ended, with its reason.

### Where the time went

Each step shows how long it took, or how long it runs so far. Under it, what it
was at when that took more than 10 seconds: Bolt's or Mimic's session, a
command (all tests, an install), the commit and push through the git hooks,
waiting for GitHub (a request it has not answered, such as the merge itself and
the download of main around it), the wait for its turn to merge, the copy's products
starting, and **Waiting for Claude**: the time Claude could not be reached.
That wait happens inside a session, so it is left out of Bolt's or Mimic's time
at work, while the step's time still counts all of it. Runs from before the wait
was recorded show it as work. Runs from before the merge was recorded show
its wait as nothing recorded.

A minute or more that none of these explains says **Nothing recorded for …**.
So does a minute or more **between steps**, or after the last one. A step that
runs with a long command is slow; one waiting for GitHub or its turn is
waiting; one that runs with nothing recorded may be stuck. While History is
open, it reads the runs again every few seconds.

A step that ended while a session was still working on the card says which one
Kobble stopped (Bolt's or Mimic's), how many programs, what it was last at, and
whether it left changes ([when a step ends](one-session.md#when-a-step-ends)).

A run Kobble ended in the middle of says **Cut off**, when and by what
([Kobble's log](../../built/kobble-log.md)); the card's panel says it too. The step
it was on, and what that step was at, run until then.

A card's **Activity** has **Step times**, which opens its runs here.

A [merge job](merging.md) after a build is a run of its own, not another
attempt: it is headed **Merge job**.

Only a run that waited for your decision is labelled **Waiting for you**. The
text of your answer is never kept.

## The same from a terminal

```
npx software-factory kobble history [--card <n>] [--step <name>] [--reason <code>] [--since <date>] [--until <date>] [--limit <n>] [--offset <n>]
```

It prints JSON, for your assistant.

## For agents

| What                 | Where                                                                          |
| -------------------- | ------------------------------------------------------------------------------ |
| Run records, reasons | `packages/server/src/extensions/factory/builder/build-runs.ts`                 |
| Parts of a step      | `packages/server/src/extensions/factory/builder/run-parts.ts`, `step-parts.ts` |
| Counting the times   | `packages/server/src/run-times.ts`, shared with Sieve's digest                 |
| Times on the page    | `packages/dashboard/src/extensions/factory/run-times.ts`, `run-steps.tsx`      |
| Filters and attempts | `packages/server/src/extensions/factory/builder/run-history.ts`                |
| The lock             | `packages/server/src/extensions/factory/builder/run-lock.ts`                   |
| Page                 | `packages/dashboard/src/extensions/factory/run-history.tsx`                    |
| Why a card is stuck  | `packages/dashboard/src/lib/stuck-view.ts`                                     |
| The command          | `packages/server/src/owner/command.ts`                                         |

- **The route** is `GET /api/kobble/factory/history`, per project, with
  `card`, `step`, `reason`, `since`, `until` (exclusive), `limit` (50, at most 100) and `offset`. It answers the factory's page or the local owner token.
- **A retry** in the answer says what let it go on (`proceededBy`) and why the
  earlier run waited or stopped (`waitedFor`).
- **Several builders** may write the run file at once: each change takes a lock
  folder next to it.

Checked by tests: `factory-run-history.test.ts`, `build-runs.test.ts`,
`step-parts.test.ts`, `claude-unreachable.test.ts` and `run-times.test.ts`.
