# The build line

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Features](../index.md) · [The Factory](factory.md)

**Type:** Reference · Answers: which steps does a card go through from To do to Review or Done, when are the tests run and the feature tried, and what can a team change?

A card goes through **Build**, **All tests**, **Mimic tries it** and **Merge**,
and ends in Done, or in Review for you. A team can add shorter lines of its own.

```mermaid
flowchart TD
  take["Take the card, sync with main"] --> build["Build"]
  build --> tests["All tests"]
  tests --> mimic["Mimic tries it"]
  mimic -- broken --> build
  mimic --> pr["Open the pull request, Can it be merged?"]
  pr --> end1["Merge to Done, or wait in Review"]
```

What a machine can settle comes first, so an agent, and then you, see only what
is left.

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
more go at what still clashes. What Bolt cannot settle, the card asks you. A
second clash, because main moved meanwhile, gets a second round.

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
  All tests comes right after.
- A session that ends unfinished is followed by the next, up to five in a row.
- Two sessions in a row that add no commit stop the card.

## All tests

Every card runs them. Kobble merges main again if it moved, runs the
[checks](checks/factory-checks.md) on what the card changed, with
[the factory's own](checks/checks-that-ran.md#the-factorys-own-checks), and
pushes through the repository's git hooks. Red goes to **Fix the checks**, up
to three rounds. Only work that passes is pushed, and there are no draft pull
requests.

## Mimic tries it

Mimic, who did not build the card, uses it in a conversation of its own and
writes [the card's page](checks/feature-check.md). **Broken** goes back to
Build, twice at most, then the card asks you.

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

## The same code is never tested twice

Kobble keeps a fingerprint of the code that passed. Run files, pictures and the
shared memory are not code, so changing them calls for no new tests.

| When                                                        | What happens                                                |
| ----------------------------------------------------------- | ----------------------------------------------------------- |
| Code changed since its tests, and the card waits for you    | Back to **All tests** before it is pushed.                  |
| Code changed since its tests, and the card merges by itself | It is pushed, and [the merge line](merging.md) tests it.    |
| Main moved before **Merge**                                 | The card joins [the merge line](merging.md#the-merge-line). |
| The card only goes back for the tests                       | Mimic does not try it again.                                |
| Fixing red tests or a clash changed the product             | Mimic looks again at what that change touches.              |

Going back to the tests is a normal step, not a failure. After three times the
card waits for you. A card says "every check passes" only when checks ran on it.

**Merge** and **Resolve** never make Mimic try the card again. After a restart,
a finished Build is not run again.

## The team's own lines

A team keeps lines of its own beside the default one:

```json
{
  "lines": [
    {
      "id": "short",
      "name": "Short line",
      "about": "Small changes, built and merged quickly.",
      "leaveOut": ["check-feature"]
    }
  ]
}
```

A card labelled `line: short` walks that line. An opened card names its line,
and [How it builds](how-it-builds.md) shows each one.

- Only agents' steps can be left out. Every card is still tested and goes
  through a pull request.
- A step that a kept step goes back to stays: Mimic goes back to Build.
- A fixer goes with the step it fixes.
- A card labelled `type: bug` is always tried by Mimic.
- A line that breaks these rules is ignored, and the factory's problems say so.

A line that leaves out Mimic, like the example, ends its cards in Review.

## For agents

| What                        | Where (`packages/server/src/`)                               |
| --------------------------- | ------------------------------------------------------------ |
| The steps, as data          | `extensions/factory/flow-steps.ts`                           |
| Walking the line            | `extensions/factory/builder/walk.ts`                         |
| What each step does         | `extensions/factory/builder/build-line.ts`                   |
| Before a card is taken      | `extensions/factory/builder/take-guards.ts`                  |
| What passed, kept for later | `extensions/factory/builder/kept.ts`, `only-pull-request.ts` |
| Clashes Kobble settles      | `packages/core/src/copies/main-merge.ts`                     |
| Team lines                  | `lines.ts` here, and `packages/core/src/extensions/lines.ts` |

- A card built already, with nothing new asked since it was handed over, walks
  only the runner's steps and their fixers, and Mimic for a changed product
  (`catchUpFlow`, `onlyCatchesUp`).
- An install that fails on links leading round in a circle (`ELOOP`) removes
  the copy's `node_modules` folders and installs once more.
- An upgrade card from an earlier Kobble ("Upgrade Kobble to 0.15.0") whose
  release main already pins, or a newer one, goes to Done without a session.
- A line that still names Refactor or Record learnings loads without them. A
  card from before 0.16.6 stopped at Mimic's step is tested first.
- A job cut off while Bolt changed the product makes Mimic look again.

Tests: `four-steps.test.ts`, `unreliable.test.ts`, `flow-drawing.test.ts` and
`builder-lines.test.ts` in `packages/server/test/`.

The team's own lines are in `factory/lines.json`.

**Why:** [Build, All tests, Mimic tries it, Merge](../../../decisions/0115-build-all-tests-try-it-merge.md),
[the card is the plan](../../../decisions/0004-hand-off-card-is-the-plan.md),
[build from the agreed prototype](../../../decisions/0003-build-from-the-agreed-prototype.md),
[push only passing work](../../../decisions/0007-push-only-passing-work.md).
