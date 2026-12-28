# The team's own build lines

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Features](../index.md) · [The build line](build-line.md)

**Type:** Reference · Answers: how does a team add a shorter build line of its own, which cards walk it, and what can it leave out?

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

The lines are in `factory/lines.json`, read by `packages/core/src/extensions/lines.ts`
and `packages/server/src/lines.ts`.

- A team's own step placed after **All tests** is not walked in a build, as the
  card is in the merge line by then. Place it after `quick-check`.
- A line that still names Refactor or Record learnings loads without them.

Tests: `builder-lines.test.ts` in `packages/server/test/`.
