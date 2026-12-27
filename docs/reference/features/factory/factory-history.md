# Stuck cards and run history

[Knowledge base](../../../index.md) · [Features](../index.md)

**Type:** Reference · Answers: how can I see why a card stopped, and what the runs before did?

A card that stopped and needs you shows under **Stuck**. **History**, under
**How it builds**, lists what ran on this computer in the last 30 days, step by
step.

## What Stuck says

| The card says        | It means                                              |
| -------------------- | ----------------------------------------------------- |
| **Your decision**    | A question only you can decide                        |
| **Needs something**  | Something only you can give, such as a key or a login |
| **Could not finish** | The same thing could not be done, or setup failed     |
| **Out of sessions**  | It used its sessions and is not finished              |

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

A run Kobble ended in the middle of says **Cut off**, when and by what
([Kobble's log](../../kobble-log.md)); the card's panel says it too.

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

| What                 | Where                                                           |
| -------------------- | --------------------------------------------------------------- |
| Run records, reasons | `packages/server/src/extensions/factory/builder/build-runs.ts`  |
| Filters and attempts | `packages/server/src/extensions/factory/builder/run-history.ts` |
| The lock             | `packages/server/src/extensions/factory/builder/run-lock.ts`    |
| Page                 | `packages/dashboard/src/extensions/factory/run-history.tsx`     |
| Why a card is stuck  | `packages/dashboard/src/lib/stuck-view.ts`                      |
| The command          | `packages/server/src/owner/command.ts`                          |

- **The route** is `GET /api/kobble/factory/history`, per project, with
  `card`, `step`, `reason`, `since`, `until` (exclusive), `limit` (50, at most 100) and `offset`. It answers the factory's page or the local owner token.
- **A retry** in the answer says what let it go on (`proceededBy`) and why the
  earlier run waited or stopped (`waitedFor`).
- **Several builders** may write the run file at once: each change takes a lock
  folder next to it.

Checked by tests: `factory-run-history.test.ts`.
