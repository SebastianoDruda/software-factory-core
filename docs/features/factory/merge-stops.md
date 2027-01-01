# When a merge stops

[Knowledge base](../../index.md) · [Features](../index.md) · [The Factory](factory.md)

**Type:** Reference · Answers: what does a card say when its merge or Resolve cannot get through, and what helps?

The card is in the [Your turn
bar](cards/stuck-cards.md#what-the-your-turn-bar-shows). A stop that asks you
something has an answer box. Any other stop has a report: what went wrong,
whether it is the card's fault, and **Merge again**. In the card's panel npm's
or git's own words are behind **Show details**
([what it looks like](../../design/patterns/stuck.md)). The comment on the card has
the sentence first and the log folded.

A card whose merge stopped and that clashes with main says both in that one
report, with its one button. The card on the board says only **Your turn**.

- **It has a question:** Bolt asks how a clash or red tests should be settled.
  The card waits in Review. Answer there, then press **Merge** again, or
  **Resolve** where Kobble does not merge itself.
- **A download doesn't come through** while the packages are installed (the
  network, or a server that does not answer): the job pauses and is tried
  again by itself, three times within about ten minutes. Only then does it
  stop, naming the server.
- **The packages don't install for another reason**, such as a lock file that
  does not fit: Bolt gets all npm said and fixes it, without waiting.
- **You press Stop:** it works until the merge itself. What was settled is
  kept, and a test run already going finishes first.
- **Main moves every time:** the card goes back to the tests three times, then
  waits in Review.
- **The code host cannot merge, or refuses:** the card waits in Review.
- **Something else breaks:** nothing is merged, and the error is in the details.

A card that was merging by itself and stops goes to Review, so Bolt does not
take it up again.

When another computer merged in between and main now differs from what was
tested, the card stays merged. A stuck card "Check main: …" appears in
Backlog, to run the checks on main.

## Out of time is not red

The message says "Not merged yet: the tests ran out of time." when every
failure of the tests is a time-out. When even one is something else, or not
all of them can be read, it says the tests are still red. Either way the
merge stops and no test counts as passed.

A time-out is a test runner's own time limit, or a project's wait that gave up
with an error beginning "Timed out waiting". An expectation that waited and
never saw its thing is not one.

**See:** [merging](merging.md), `builder/merge-stop.ts` and `halt-note.ts` in
`packages/server/src/extensions/factory/`.
