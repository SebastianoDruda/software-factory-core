# Repeatable agent evals

[Knowledge base](../../../../index.md) · [Reference](../../../index.md) · [Features](../../index.md) · [Mimic tries it, the step](feature-check.md)

**Type:** Reference · Answers: how are saved cases of the agents' behavior run, which cases fit which change, and what does a report say?

Run `npm run eval:agents` in the core checkout after changing what an agent is
told or can use. It plays saved cases against the real AI, apart from the
normal checks and from a card's own **Mimic tries it**.

## How to run it

For example, compare an empty section of a screen with a filled one, under the
same promise:

```sh
npm run --silent eval:agents -- --provider codex --case checker-empty --case checker-content --trials 2
```

| Option       | What it does                                           |
| ------------ | ------------------------------------------------------ |
| `--provider` | `codex` or `claude` (Claude Code); needed              |
| `--case`     | a case, repeatable; `all` (the default) runs every one |
| `--trials`   | 1 (the default) to 3, to see whether a result repeats  |
| `--model`    | picks a model                                          |
| `--help`     | lists the cases                                        |

## Which cases fit a change

| Change                                   | Cases                                                        |
| ---------------------------------------- | ------------------------------------------------------------ |
| Mimic's prompt, pages or drawing guides  | `checker-empty`, `checker-content`                           |
| Mimic's navigation or persistence        | `checker-navigation`, `checker-reset`, `checker-persist`     |
| Mimic's second round                     | `checker-recheck`                                            |
| Bolt's first look and questions          | `builder-unresolved`                                         |
| Exploration conversation or plan tool    | `exploration-correction`                                     |
| Sieve's try-out                          | `try-out-reproduce-reset`                                    |
| Mimic's page or its three words          | `word-deletes-data`, `word-cannot-try`, `word-planted-fault` |
| Owner's coding assistant and exploration | `use-factory-open-decision`                                  |

## What a report says

The JSON goes to standard output: redirect it to a file and attach it to the
card or pull request, with the command and the counts. A readable summary
goes to standard error.

Each trial says what was expected, what was observed, and `pass`, `fail` or
`unavailable`. An unavailable trial leaves the behavior unverified. The model
reads `provider default` when none was picked.

One failed trial is not yet a regression: some cases judge an answer by its
words. Run two or more, and try a new case against the old guides too. A case
that passes there guards the behavior; it does not prove the change.

## For agents

| What                  | Where                                  |
| --------------------- | -------------------------------------- |
| The command           | `packages/server/bin/agent-evals.ts`   |
| The runner and report | `packages/server/src/evals/runner.ts`  |
| The saved cases       | `packages/server/src/app/agent-evals/` |
| Made-up products      | `packages/server/src/evals/`           |

- Trials use made-up data and local stand-ins for the code host and the board.
- Browser cases start a headless browser each, so the factory's Playwright MCP
  must be able to start.
- Codex needs app-server support for named permissions profiles, and a worker
  that can start their filesystem helper.
- Each trial runs in a folder of its own under `factory/scratch`.
- Tests of the harness, without the real AI: `agent-evals.test.ts` and
  `agent-eval-conversations.test.ts` in `packages/server/test/`.
