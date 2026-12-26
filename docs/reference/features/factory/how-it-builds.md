# How it builds: the build line's dialog

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Features](../index.md) · [The Factory](factory.md)

**Type:** Reference · Answers: what does How it builds show of the line a card walks, and of its last runs?

## How it builds

**How it builds**, at the head of Building, opens the build line in a large
dialog (`/factory/flow`): what the builder does to a card from To do to where
it ends, step by step, left to right in five phases (Prepare, Build, Verify,
Test, Hand over). An agent step is a blue circle, a runner step (the factory's
own code) a grey square. A fixer (Resolve conflicts, Fix the checks) sits
under the step it fixes; red dashed arrows say what a failure does (the one
back from Mimic says broken), and a hand marks a step that can stop and ask.
**Can it be merged?** is a diamond; Review and Done are both drawn as ends,
and arrows go back from Open the pull request and Merge to All tests when the
code (or main) changed after the tests passed. With Auto-merge off the map
shows that every card goes to Review; the switch is on the decision step.

Tapping a step shows how it is made: what it does, the skill it follows with
each of its pages to read (the real files), the page it is pointed to, the
tools it has, where it goes, its limit, what Kobble does itself and the code
behind it. The steps are data the extensions declare (`flow` in their
declaration, core `flow-step.ts`, ordered by `flow.ts`): Factory's own
(`extensions/factory/flow-steps.ts`); Testing adds none, its personas are for
feedback. It is the line the builder walks on every card ([the builder](builder.md)). **Failures,
last 10 runs** counts where the last runs failed or stopped, and a card's
panel links to **Run of #N**: its last run on the line, each step passed,
failed (with what it found) or on now. The builder keeps the runs step by step
next to its working copies (`build-runs.json`, the newest 30,
`builder/build-runs.ts`; `GET /api/kobble/factory/runs`).
