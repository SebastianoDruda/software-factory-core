# Lint: faster in Kobble, unchanged in the kits

**What is different:** `npm run lint` in Kobble now uses two processor threads and takes about 40 % less time (about 1¾ minutes instead of about 3). It checks the same files by the same rules. Nothing new on any page, and **All tests** is not expected to finish sooner. Products built with the kits stay as they are, with no upgrade step.

## Kobble

- [x] Lint runs on several cores, with no cache
- [x] A fault put in on purpose still fails: a promise that another file returns and nobody waits for
- [x] At least a quarter faster, on this 12-core computer while other work ran

  | ESLint | time | peak memory |
  |---|---|---|
  | one thread (before) | 152, 166, 205, 229 s | 3.7 GB |
  | **two threads** | 100, 104, 115 s | 6.3 to 6.8 GB |
  | four threads | 96 s | 11.6 GB |

  Load went from about 7 to 32 during these runs. Two threads, not four: four was little faster and needed almost twice the memory.

## The kits: not changed

- [x] Each starter grown to about 450 to 550 files (every source file copied nine times), timed with and without `--concurrency auto`, three runs each, load 19 to 26

  | Starter | before | with `auto` | peak memory before → with `auto` |
  |---|---|---|---|
  | React web app | 24, 22, 23 s | 24, 21, 16 s | 1.6 → 5.2 GB |
  | NestJS backend | 16, 18, 15 s | 18, 21, 12 s | 1.3 → 4.4 GB |
  | Expo app | 26, 32, 21 s | 24, 28, 20 s | 2.0 → 6.5 GB |

  None got a quarter faster, so by the plan's rule no kit changes and there is no migration.

## Not tried

- [ ] Timing beside exactly two test runs. Auto mode blocked my command that wrote a script to start two test runs and stop them again, so I did not start any. The times above were taken while other work kept the computer busy, mostly more than two test runs would.
- [ ] Timing on a quiet computer. It was never idle; the kits in particular might gain more with nothing else running.

## What I'm unsure about

- **Kits with a fixed two threads** instead of `auto`: on the grown starters this gained roughly 20 to 35 %, but the fresh, small starters were sometimes slower. The plan asks for `auto`, so I did not change them.
- **Card #1163 is not in main yet.** Kobble's lint therefore does not ask for a share of the cores; it always uses two threads, one more than before.
- **A smaller computer:** lint now needs about 3 GB more memory.
- **The problem this card was first about** (the same checks running twice in one step) is not part of the agreed plan; card #1163 covers it.
