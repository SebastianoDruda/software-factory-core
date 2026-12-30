# Reading the board

[Knowledge base](../../index.md) · [Features](../index.md) · [The Factory](factory.md)

**Type:** Reference · Answers: how often is the board read, and what does a reading ask of GitHub?

The factory reads the board every five minutes, or at once when something
happens. A reading asks GitHub for as little as it can, because all factories
on a computer share one account's hourly limits.

## When it is read

| When                                                  | The board is read                |
| ----------------------------------------------------- | -------------------------------- |
| Nothing is happening                                  | every five minutes               |
| The factory did something, or you press Read it again | at once                          |
| GitHub sends live events                              | at once, and every 15 minutes    |
| Little is left of the hourly limit                    | timed reads every thirty minutes |
| GitHub refuses for now                                | when the limit opens again       |

- A reading shows the cards first and works out their signs a moment later.
  When a sign changed, the page is told once more.
- **Offline:** the page reads from Kobble on its own computer also when the
  browser says it is offline.
- **Live events** come to this computer with no public address. Events a few
  seconds apart make one reading. When they stop, the board is read every five
  minutes again.
- A card moved on a **personal account's** board sends no event, so it shows
  with the next timed reading. An organisation's board sends it.
- **Little left** means less than a fifth. Events and the factory's own actions
  still read at once, and the board says so.
- **Refused:** the board waits until GitHub says the limit opens, or a quarter
  of an hour, and says until when.

An open Factory page shows a refused or failed reading at once, without being
loaded again, and a card that stops meanwhile no longer shows its step.

## What a reading costs

GitHub gives an account, each hour, 5,000 GraphQL points and 5,000 REST
questions, and 30 searches a minute.

- The board's items come together, with when each issue last changed and what
  is left of the limit.
- A card's text and comments are read again only once it changed. A card
  another computer is building is read each time.
- The pull requests of all cards come from one listing. What was said on one is
  read again only once it changed.
- Who is signed in is remembered for an hour.
- The [feedback board](../everywhere/feedback-board.md)'s search is remembered
  for five minutes.

## For agents

| What                        | Where                                                                                                |
| --------------------------- | ---------------------------------------------------------------------------------------------------- |
| The timer, events and reads | `packages/server/src/extensions/factory/builder/`: `board-work.ts`, `connect-work.ts`, `snapshot.ts` |
| Low and used-up limit       | `builder/tracker-limit.ts`, `packages/server/src/extensions/github/limit.ts`                         |
| Live events                 | `packages/server/src/extensions/github/live.ts` (`gh webhook forward`)                               |
| What one reading asks       | `extensions/github/`: `items.ts` (100 items a question), `pull-requests.ts`, `signed-in.ts`          |

A code host has live events when it offers `live`. Without them the five
minute timer is all there is.
