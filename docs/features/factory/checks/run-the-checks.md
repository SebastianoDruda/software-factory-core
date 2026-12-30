# Run the checks: what is still open on a card, tried here

[Knowledge base](../../../index.md) · [Features](../../index.md) · [The Factory](../factory.md)

**Type:** Reference · Answers: how does a card in Review get its open lines tried, on which computer, and what can a person say of a line themselves?

A card in Review can have lines nobody could try: the build ran on another kind
of computer, or something was missing. **Run the checks** has Mimic try only
those lines, on the computer where you press it. Nothing is built.

## What you see

- **Run the checks**, with Mimic's face, in the box of an opened card in Review.
  It shows while a line is **Not tried** or **Partly tried** and this computer
  can try it.
- **Run this check** under an opened line does the same for that line alone.
- While it runs, one line says "Mimic is trying 4 things on this Mac" (or "on
  this computer") with **Stop**. What was seen before Stop is kept. Merge and
  Ask for a change wait. Stop also ends at once a wait for Claude to be
  reachable again, and no new try starts.
- When every place for agents on this computer is taken, the line says it waits.
- Other computers' boards say Mimic is trying the card, and on which computer.
- Afterwards each line tried has its new result and says where it was seen
  ("Tried on this Mac"). If the card's code changed meanwhile, it says which
  code was tried. Lines already tried keep their result and words.
- Sprocket offers the same button, and asks before pressing it.

## What Mimic's word means here

Mimic ends with **Works**, **Broken** or **Needs you**, as after a build. The
card stays in Review whatever the word: this run never merges, also with
**Auto-merge** on. A line left open counts as before.

Mimic changes no code. It tries the pull request's newest commit in a copy of
its own, and writes what it sees on the card's page.

## A line only you can do

Some things Mimic cannot do, such as using your own Safari. Such a line stays
open with short steps and two buttons, **Works** and **Doesn't work**. The page
then says you tried it. A line marked broken makes the card **Broken**.

## A line that needs another kind of computer

Mimic notes when an open line needs a Mac, a Windows PC or a Linux computer.
Elsewhere the box says "Needs a Mac" and offers no run for that line. A page
written before this has no such notes: the button shows, and Mimic says if it
cannot look here.

## For agents

| What                              | Where (`packages/server/src/extensions/factory/`)          |
| --------------------------------- | ---------------------------------------------------------- |
| Which lines are open, the results | `builder/open-lines.ts`, `builder/open-lines-note.ts`      |
| Waiting, Stop, after a restart    | `builder/open-lines-queue.ts`                              |
| One run: claim, copy, Mimic       | `builder/open-lines-run.ts`, `builder/open-lines-copy.ts`  |
| The tool Mimic writes with        | `builder/page-tools.ts` (`result`)                         |
| The routes and their refusals     | `open-lines-routes.ts`, `card-guards.ts`                   |
| The button and the lines          | `packages/dashboard/src/extensions/factory/open-lines.tsx` |

- A run is a job of its own, not a move to To do. It takes one of the builder's
  places and the card's claim, so no card is merged, resolved or built while it
  runs, on this computer or another, and the other way round.
- The new page rides on a review-ready note with a `looked` mark, so it is no
  new hand-over of the branch: `builder/review-note.ts` lays what was seen over
  the branch's page.
- A line is words for Mimic to read. The code never runs it as a command.
- A run that ends without saying anything of a line leaves the line as it was.

Checked by tests: `open-lines.test.ts` and `open-lines-turns.test.ts` in
`packages/server/test/`.

**Why:** [Run the checks tries only what is open, and never merges](../../../decisions/1362-run-the-checks-tries-only-what-is-open.md)
