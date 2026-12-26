# The order of To do

[Knowledge base](../../../../index.md) · [Reference](../../../index.md) · [Features](../../index.md)

**Type:** Reference · Answers: which card does the builder take next, and how is that changed?

Bolt takes the card at the top of **To do**, after builds that were
interrupted. You change the order by dragging a card, with **Build next**, or
by asking an agent. There are no priority levels.

## Which cards Bolt passes over

- A card that waits for another. It says "Waits for #883".
- A **Planned** card, until you press **Let in** ([planned cards](planned-cards.md)).
- A card whose hand-off is not finished.
- A card that waits for a [pause](stuck-and-paused-cards.md) to end.

A card you answered keeps its place in the order, and says **Hint sent** until
Bolt takes it.

## How you change the order

- **Drag** a card up or down within To do. It moves at once. When saving fails,
  it goes back and the column says why, also if Bolt took the card meanwhile.
- **Build next**, in the opened card's menu, puts it on top. It is greyed out
  on the top card. Use it on a phone or with the keyboard.
- For a card that waits, Build next says "Goes first once #883 is done."
- **Ask an agent.** It uses these commands:

| Command                                            | What it does             |
| -------------------------------------------------- | ------------------------ |
| `software-factory card order <number> --first`     | Puts the card on top     |
| `software-factory card order <number> --after <n>` | Puts it below card `<n>` |
| `software-factory card list ready`                 | Prints the order         |

A new order never stops a card being built.

## Where the order is kept

The order is the board's own, so Kobble, GitHub and every computer show the
same. On GitHub it is the project's item order; on This computer a new card
goes last.

An order changed by a command or on GitHub shows with the next reading of the
board, or at once with **Read it again**.

## For agents

| What               | Where                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------- |
| Which card is next | `packages/server/src/extensions/factory/builder/decide.ts`                                        |
| Ordering           | `packages/server/src/cards/order.ts`; `place` in `cards/cards.ts`                                 |
| The page           | `packages/dashboard/src/extensions/factory/` (`todo-order.ts`, `todo-cards.tsx`, `card-menu.tsx`) |

- `place` is optional for a tracker: without it there is no dragging and no
  Build next, and the command says so.
- **Tested** (`card-order.test.ts`, on the server and in the page): the moves
  and the command. GitHub is tested against a stand-in only.
