# How much faster: timing a speed promise

[Knowledge base](../../../index.md) · [Features](../../index.md) · [The Factory](../factory.md)

**Type:** Reference · Answers: how is a promised speed gain measured, so that Bolt and Mimic get the same answer?

A card that promises to make something faster is timed with one command, by
Bolt while building and by Mimic when trying it:

```text
npx software-factory time --promise 40 -- npm test
```

`--promise` is the percent less time the card promises (twice as fast is 50;
a figure said as "about 40%" goes in a little lower, as 35; left out, the
promise is "faster", which takes at least 5% less time). It is run in the product's folder, on
committed code.

## How it measures

- The version before the card (where the branch left main) and the card's
  version run **in turns**, three times each, so a busy moment hits both.
- Each version is a clone of its own in `factory/scratch/time/`, with the
  copy's installed packages (copy-on-write), or `npm ci` where the lock file
  differs. A folder the copy never installed (a starter, an example) is not
  installed either. `--setup <command>` (a build, say) runs once in each,
  untimed.
- **Only one timing runs on the computer at a time**, across all cards. The
  next one waits and says so. A timing that was stopped frees its turn at
  once.
- A call stops before an agent's shell would cut it off (about 9 minutes) and
  says to run the same command again, which goes on where it stopped. One run
  longer than that cannot be timed.

It says the middle time of each version, the gain, and how far the gain of
the three turns spread.

## How it answers

| Result                             | What the card's page says                      |
| ---------------------------------- | ---------------------------------------------- |
| Every turn reaches the promise     | Works                                          |
| No turn reaches it                 | Failed, so the usual rule applies              |
| Some do and some don't: too spread | Partly tried, with the figures. It asks nobody |

## Measured once

The result is kept in the card's copy. `npx software-factory time` shows it,
and whether the product's code changed since (Kobble's own files and the docs
do not count). Mimic takes a clear result over, saying the figures are
Bolt's, and times again only when the code changed, the answer is unclear,
or what was timed is not what the card promised. The same command again
gives the kept result; `--again` times anew.

Not covered: a gain only seen by clicking through a page, unless a command or
a test can run those steps.

## For agents

| What                                        | Where                                   |
| ------------------------------------------- | --------------------------------------- |
| The command, the turns, what is kept        | `packages/server/src/timing/command.ts` |
| One timing at a time (a port it listens on) | `timing/turn.ts`                        |
| The two versions                            | `timing/versions.ts`                    |
| The figures and the answer                  | `timing/figures.ts`                     |

Tests: `packages/server/test/time-command.test.ts`.
