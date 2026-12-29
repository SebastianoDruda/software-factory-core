# When GitHub hiccups

[Knowledge base](../../index.md) · [Features](../index.md) · [The Factory](factory.md)

**Type:** Reference · Answers: what does Bolt do when GitHub answers late, with an error page, or not at all, and what does a card that pauses on it keep?

A hiccup at GitHub does not fail a card. The factory asks again, then pauses it
for ten minutes and carries on by itself, keeping what was built.

```mermaid
flowchart TD
  A[GitHub does not answer] --> B[Ask again]
  B --> C{Answered?}
  C -->|yes| D[Card goes on]
  C -->|no| E[Pause 10 minutes]
  E --> D
```

## What counts as a hiccup

- A late answer, or a dropped connection, to GitHub's command line or to git.
- An error page (500, 502, 503, 504), "Internal Server Error", or a query
  GitHub could not finish.
- A connection that could not be set up: a timed-out handshake, a failed lookup
  or a request that ran out of time.
- GitHub closing the connection ("closed by remote host"), unless git also says
  it failed to push some refs. Then a git hook only printed those words.

Two things are not hiccups:

- **The hourly limit** is a pause of its own: every card waits.
- **A refusal**, such as a missing right or "no commits", stays a refusal.

## When it asks again

A call is made up to four times, waiting 5, 15 and 45 seconds in between. The
card's activity says "GitHub did not answer, trying again". This covers:

- taking a card: looking for its pull request, moving it and saying it started;
- handing it over: the pull request and **Can it be merged?**. The merge itself
  is asked only once: if it fails, the card waits in Review;
- **Quick check** and **All tests**: what it needs from GitHub, and the push;
- the push of Kobble's own upgrade.

Only the call that got no answer is made again. The checks run once, and the
work is committed once. A hiccup anywhere else pauses the card straight away.

Each try has 60 seconds, and opening the pull request as a whole has four
minutes. The tries during those have no limit of their own, because a
push runs the repository's git hooks, which may take long.

## When the card pauses

The card pauses for ten minutes, never stuck, and the factory carries on with
it by itself. A comment on the card ends the pause sooner.

A card that pauses while it is handed over keeps what it built. When the pause
ends, the factory only hands it over: no new build. Tests run again only when the code
has to change, for example because main moved.

A finished **Build** or **Try it** is kept too when the hourly limit runs out
right after it: the card goes on with the next step, and neither runs again.
The factory asks GitHub for the main branch's name once per job, so noting the
step as finished needs no answer.

That holds only while you wrote nothing on the card since the factory's last
note, and the branch is still where the checks passed. Otherwise the card walks
the whole line.

To see it happen without using up a real limit, run one of the demo's
[`github-limit` cases](copies/environment.md#trying-a-case-in-the-demo).

Your own **Pause** is different: the card waits for **Resume**.

## For agents

| What                   | Where                                                                            |
| ---------------------- | -------------------------------------------------------------------------------- |
| What counts            | `hiccup`, `gitHiccup` in `packages/server/src/refused.ts`                        |
| Trying again           | `codeHostCall` in `packages/server/src/code-host-calls.ts`                       |
| Time limits            | `stopAfter` in `packages/server/src/time-limit.ts`; `realCli` in `github-cli.ts` |
| The push               | `packages/server/src/push.ts`, used by cards and Kobble's upgrade                |
| The card's folder      | `builder/job-place.ts`: looked up once per job                                   |
| The pause              | `packages/server/src/extensions/factory/builder/usage-limit.ts` (`slowPause`)    |
| Keeping what was built | `builder/build-runs.ts` (`pullRequestLeft`), `builder/only-pull-request.ts`      |

- A time limit counts from the call itself. A timer that rings early, after a
  long stop or sleep, is set again for the rest.
- The paused card's run is closed at once, its step marked `stopped`. The
  owner's **Pause** keeps the run open (`builder/holds.ts`).

**Checked by tests:**

- `passing-github-errors.test.ts`: the growing waits ending as `Slow`, the limit
  under a jumping clock, a take that fails once or keeps failing, and a pull
  request that fails once or keeps failing.
- `checks-github-silent.test.ts`: an answer or a push missed during the checks,
  and a push that never gets through.
- `slow-github.test.ts`: the words that make a hiccup.
- `github-limit-after-work.test.ts`: the limit running out as Build or Try it
  ends.
- `demo-github-limit.test.ts`: the same with the demo's pretended limit and
  stand-in.
