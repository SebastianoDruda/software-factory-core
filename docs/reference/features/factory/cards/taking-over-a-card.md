# Taking over a card

[Knowledge base](../../../../index.md) · [Reference](../../../index.md) · [Features](../../index.md) · [The Factory](../factory.md)

**Type:** Reference · Answers: how does the owner move a card that another computer's factory holds to this computer's factory, and what does it check?

Press **Build here** in the card's panel. The card moves to To do, and this
computer's factory builds it, carrying on from what the other one pushed or
saved.

```mermaid
flowchart TD
  A[Card built on another computer] -->|Build here| B[This factory owns it]
  B --> C[To do]
  C --> D[Built here, from the saved work]
```

## One card, one owner

Several factories may build from one board. A factory takes a card before it
writes or copies anything, and only one of them can. A card it paused stays its
own. It lets go when the card leaves building.

## When you press Build here

Use it when the other computer cannot work: its usage limit is reached, or it
is off. The button is only on a card in Building that another factory holds,
and only while Bolt is switched on here.

1. This factory takes the card over.
2. The card says "Taken over by …'s factory, from …'s", and whether its branch
   already has work.
3. The card goes to To do and is built when its turn comes
   ([the order of To do](to-do-order.md)).

If the card changed hands at that very moment, the button says so and nothing is
written. A card this factory holds, or nobody holds, refuses Build here.

## What the other computer does

- It saves nothing over the card and stops before it would push the branch.
- A session running there goes on until then.
- Work it did since its last stop stays in its own folder.

## When a card is let go without Build here

- **Back to To do** on a card you paused: the factory lets go with its next
  reading of the board, once the work is saved.
- A card in To do still claimed after ten minutes counts as left behind, and the
  next factory takes it.

## For agents

| What      | Where                                                                                                                                                    |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The rules | `packages/server/src/extensions/factory/builder/`: `card-controls.ts` (`buildHere`), `claims.ts`, `card-refs.ts`, `owned.ts`, `card-copies.ts` (`letGo`) |
| Who shows | `builder/claim.ts`, `who-builds.ts`                                                                                                                      |
| The route | `packages/server/src/extensions/factory/card-control-routes.ts` (`POST /api/work/build-here`)                                                            |
| The page  | `packages/dashboard/src/extensions/factory/` (`card-controls.tsx`, `card-view.ts`: `canBuildHere`)                                                       |

- The claim is the git ref `refs/kobble/claims/issue-<n>` on origin, made only
  while it is not there. Build here moves it from the value it had.
- Build here and Back to To do mark their note `moved-back`.
- **Tested:** `build-here.test.ts`, `claim.test.ts`, and `card-view.test.ts` in
  the page (the button only on such a card).
- **Seen by eye** in the demo's stand-in board, with a made-up reading
  ([the run](../../../../../factory/runs/issue-447-build-here.md)).
- **Not tested:** a real build of a pushed branch, and the builder starting the
  taken-over card.
- **Not built:** taking over all paused cards at once.

**Why:** [one card, one owner, one folder](../../../../decisions/0108-one-card-one-owner-one-folder.md)
