# Checks of several cards at once

[Knowledge base](../../../index.md) · [Features](../../index.md) · [All tests](factory-checks.md)

**Type:** Reference · Answers: how do the checks of different cards run side by side without meeting each other's test servers and data?

An agent's session ends with its answer, with everything it started, so nothing
keeps working in the copy while the checks run.

Checks of different cards run side by side
([decision 0113](../../../decisions/0113-the-drawn-line-is-the-whole-logic.md)).
So that they do not meet each other's test servers and data, every check and
session in a working copy is told which copy it is in:

| Setting               | What it is                                                      |
| --------------------- | --------------------------------------------------------------- |
| `FACTORY_COPY`        | the copy's folder                                               |
| `FACTORY_COPY_NUMBER` | a number no other copy on this computer has                     |
| `FACTORY_PORT`        | the first of a hundred ports only this copy uses, from 20000 up |

A product turns these into the settings its tests read with its `checkEnv`
setting. `{port}`, `{port+1}`, `{number}`, `{copy}` and
[another product's](../copies/copy-settings.md) are filled in:

```json
"checkEnv": { "E2E_PORT": "{port}", "TEST_DATABASE_NAME": "shop-test-{number}" }
```

Browser tests whose Playwright settings read `E2E_PORT` get it anyway. Your own
checkout gets none of these.

Before each round of checks, the factory also stops programs still running in
that copy or its demo folders, never another copy's or the owner's. It does
this after each agent's turn in the copy too. On Windows it cannot.

[All tests](factory-checks.md) is the step these checks run in.
