# The build line

[Knowledge base](../../index.md) · [Features](../index.md) · [The Factory](factory.md)

**Type:** Reference · Answers: which steps does a card go through from To do to Review or Done, and when are the tests run and the feature tried?

A card goes through **Build**, a **Quick check**, **Mimic tries it**,
**All tests** and **Merge**, and ends in Done, or in Review for you.
A team can add [shorter lines of its own](team-lines.md).

```mermaid
flowchart TD
  take["Take the card, sync with main"] --> build["Build"]
  build --> quick["Quick check"]
  quick --> mimic["Mimic tries it"]
  mimic -- broken --> build
  mimic --> pr["Open the pull request, Can it be merged?"]
  pr -- no --> review["Wait in Review for Merge"]
  pr -- yes --> tests["All tests, in the merge line"]
  review --> tests
  tests --> merge["Merge to Done"]
```

What a machine finds in a minute comes before Mimic. All tests take longer and
run once, on the code that is merged.

## Take the card and sync with main

The card moves to Building and gets its own [copy](copies/build-copies.md)
and branch, `factory/issue-<number>`. The newest main is merged in before any
work. A card someone works on by hand is left to them, and a card with
[nothing left to build](one-session.md#when-a-card-has-nothing-left-to-build)
goes to Done. A card with
[parts still to do](nothing-untrue-or-lost.md#a-card-with-parts-still-to-do) is
built, also when a pull request of it is merged already. The copy's packages
follow main's lock file.

Files that clash go to **Resolve conflicts**, where Bolt settles them, with one
more go at what still clashes. A question from Bolt stops there at once: the
card asks you, and nothing is merged before you answer. So does a clash Bolt
cannot settle. A second clash, because main moved meanwhile, gets a second
round.

Kobble settles some clashes itself: lessons pages keep both sides, and the
[list of decisions](../everywhere/knowledge-base.md#decisions) and overview
pages are written again. Conflict markers left in a file count as a clash.

## Build

Bolt first looks whether there is still something to do. If not, the card goes
to Done and says what Bolt saw. Otherwise Bolt builds the whole card its own
way, with [each product's kit and journeys](what-must-always-work.md).

- The card's text is the plan. A card with a prototype starts from the
  prototype's code and look.
- While building, Bolt runs only [the tests near the change](checks/near-tests-and-cores.md);
  the quick check runs the same right after.
- A session that ends unfinished is followed by the next, up to five in a row.
- Two sessions in a row that add no commit stop the card.

## Quick check

Kobble merges main again if it moved and runs the tests near the change, the
types, lint and format of the changed files, and each product's
[small checks of the whole project](checks/checks-that-ran.md#small-checks-of-the-whole-project),
with [the factory's own checks](checks/checks-that-ran.md#the-factorys-own-checks).
Then it pushes the branch. Red goes to **Fix the quick check**, up to three
rounds.

All tests run here already when the quick check could not say enough:

- code changed that no test imports, or a test that no product can run alone;
- a code host that cannot merge, as such a card has no merge line;
- ESLint broke down on one of the files, which is no fault in the change.

They are not run again in the merge line unless main moved.

## Mimic tries it

Mimic, who did not build the card, uses it in a conversation of its own and
writes [the card's page](checks/feature-check.md). **Broken** goes back to
Build, twice at most, then the card asks you.

## All tests

Every card that is merged runs them, in [the merge line](merging.md#the-merge-line),
with the cards that wait there too. Kobble merges main again if it moved, runs the
[checks](checks/factory-checks.md) on what the card changed, with
[the factory's own](checks/checks-that-ran.md#the-factorys-own-checks), and
pushes through the repository's git hooks. Red goes to **Fix the checks**, up
to three rounds, [beside the line](red-cards.md). Only work that
passes reaches main.

A card in Review has been tried, but not fully tested: it says "all tests run
when you press Merge". Merged on the code host's own page, it skips them.

## Merge

**Open the pull request**, **Can it be merged?** and **Merge** follow
([merging](merging.md)). A branch with no change from main has no pull request:
the card goes to Done.

Bolt only commits, and never pushes. Kobble pushes the card's branch, and the
work reaches main only when the card is merged.

## When a step cannot go on

A step that fails because something went wrong is
[tried again](cards/stuck-and-paused-cards.md#something-went-wrong) before you
are asked. A card that stops short of Review waits in Backlog, stuck, with why.
Afterwards, see [where a card goes on](cards/where-a-card-goes-on.md).

## The same code is never tested twice

Kobble keeps a fingerprint of the code that passed. Run files, pictures and the
shared memory are not code, so changing them calls for no new tests.

| When                                                  | What happens                                             |
| ----------------------------------------------------- | -------------------------------------------------------- |
| Mimic changed the code, and the card waits for you    | Back to **Quick check** before it is pushed.             |
| Mimic changed the code, and the card merges by itself | It is pushed, and [the merge line](merging.md) tests it. |
| The card only goes back for the check                 | Mimic does not try it again.                             |
| Fixing the quick check or a clash changed the product | Mimic looks again at what that change touches.           |

Going back to the check is a normal step, not a failure. After three times the
card waits for you. A card says "every check passes" only when checks ran on it.

**Merge** and **Resolve** never make Mimic try the card again. Only you do, with
[Run the checks](checks/run-the-checks.md), for the lines still open. After a restart,
a finished Build is not run again, unless somebody wrote on the card since.

## For agents

| What                        | Where (`packages/server/src/`)                               |
| --------------------------- | ------------------------------------------------------------ |
| The steps, as data          | `extensions/factory/flow-steps.ts`                           |
| Walking the line            | `extensions/factory/builder/walk.ts`                         |
| What each step does         | `extensions/factory/builder/build-line.ts`                   |
| Before a card is taken      | `extensions/factory/builder/take-guards.ts`                  |
| The quick check             | `extensions/factory/builder/quick-checks.ts`                 |
| What passed, kept for later | `extensions/factory/builder/kept.ts`, `only-pull-request.ts` |
| Clashes Kobble settles      | `packages/core/src/copies/main-merge.ts`                     |

- A card built already, with nothing new asked since it was handed over, walks
  only the runner's steps and their fixers, and Mimic for a changed product
  (`catchUpFlow`, `onlyCatchesUp`).
- An install that fails on links leading round in a circle (`ELOOP`) removes
  the copy's `node_modules` folders and installs once more.
- An upgrade card from an earlier Kobble ("Upgrade Kobble to 0.15.0") whose
  release main already pins, or a newer one, goes to Done without a session.
- A card an older Kobble stopped at its tests goes on at the quick check.
- A job cut off while Bolt changed the product makes Mimic look again.

Tests: `four-steps.test.ts`, `unreliable.test.ts` and `flow-drawing.test.ts` in `packages/server/test/`.

**Why:** [all tests run once, in the merge line](../../decisions/1251-all-tests-run-once-in-the-merge-line.md),
[the card is the plan](../../decisions/0004-hand-off-card-is-the-plan.md),
[build from the agreed prototype](../../decisions/0003-build-from-the-agreed-prototype.md),
[push only passing work](../../decisions/0007-push-only-passing-work.md).
