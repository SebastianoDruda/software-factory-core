# When main itself is broken: its repair comes first

[Knowledge base](../../index.md) · [Features](../index.md) · [The Factory](factory.md)

**Type:** Reference · Answers: what happens to the cards when the project can't be set up or started, though no card changed anything?

Every card needs a project that can be set up and started. When the newest main
can't, one card repairs it, and the cards that met it wait behind that one. You
have nothing to do.

```mermaid
flowchart TD
  card["Bolt starts a card"] --> works{"Main sets up and starts?"}
  works -->|yes| build["The card is built"]
  works -->|no| repair["A repair card, first in To do"]
  repair --> waits["The card waits in To do"]
  waits --> build
```

## What makes a repair card

| What fails, before the card built anything           | The card's title                                    |
| ---------------------------------------------------- | --------------------------------------------------- |
| Packages, the tests' browser, making a product ready | Repair: the project can't be set up on a fresh copy |
| Starting the products with a page, tried twice       | Repair: the products don't start on a fresh copy    |

There is one open card of each kind. A later card that meets the same waits for
it too.

## What does not

- **The card has built something.** It may be what broke it, so Bolt fixes it on
  that card.
- **A download did not come through.** The card
  [pauses and tries again](cards/stuck-and-paused-cards.md).
- **The repair card itself.** It gets what failed and goes on.
- **A check fails on main.** The cards go on, and
  [main's card](checks/factory-checks.md) is first in To do.

A key or an account only you can get is no repair: it is under
[Needs setup](factory-keys.md).

## For agents

`packages/server/src/extensions/factory/builder/repair-first.ts`, asked by
`ready-on-main.ts` (setting up) and `implement-products.ts` (starting). The
waiting card gets a "moved-back" note and is blocked by the repair where cards
are tracked. Tests: `repair-first.test.ts`, `implement-products.test.ts`.
