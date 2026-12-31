# The products running in a step

[Knowledge base](../../../index.md) · [Features](../../index.md) · [Mimic tries it, the step](feature-check.md)

**Type:** Reference · Answers: which steps of the build line find the copy's products already running, and how is one restarted?

In **Build** and **Mimic tries it**, the factory has already started the
copy's products with a screen, and what they need, on the copy's own ports.
The agent can restart one, and they are stopped when the step ends.

A step a team added with a conversation of its own gets the same. **Fix the
checks** and **Resolve conflicts** get no running products.

## A product that is switched off

A product no page needs is not started for the step. The agent can ask the
factory to start it: it runs from the card's copy, with what it needs, on the
copy's own ports, and is stopped when the step ends.

- Only a product of the copy's factory with a command to start it, and not one
  set never to be started. The agent names the product, never a command, port
  or path.
- The start waits until the product answers, says where, and the product can
  then be restarted. The answer also says what stands in there.
- A start that fails says why, and the step goes on.

## Always the copy's own code

A copy serves one card after another, so an old server can be left behind.
Before starting the products, the factory stops what still runs in the copy
and its demo folders. This also happens before Sieve's try-out. Other copies
and the owner's own app are not touched.

A product that answers although the factory did not start it may run older
code. The start then fails and says so, as it does for a product that does not
come up. A failed start is tried once more.

## During Build

Build gets the same start, addresses, stand-ins and restart control as
[Mimic](feature-check.md), in each of its sessions, also for work sent back.
It is not told what only Mimic gets: which situation the card's **Try it**
button should make, and the phone app.

A product that does not start does not stop building once the card has built
something, and Build does not need a browser. Bolt is told why the start failed.
When nothing is built yet, main itself is at fault, and
[its repair comes first](../repairs-first.md).

## When a product must be restarted

The agent uses this for a product that does not reload by itself, or when a
promise needs a restart.

- Only a product the factory started for this step, also one started on
  request, can be restarted.
- The restart waits until the product answers again, also if it had stopped or
  failed.
- Other products and the demo project stay as they are.
- A refused or failed restart says why.

## For agents

All paths are in `packages/server/src/extensions/factory/builder/`.

| What                                | Where                           |
| ----------------------------------- | ------------------------------- |
| Start and stop the copy's products  | `copy-servers.ts`               |
| Stop what was left running          | `leftovers.ts` (not on Windows) |
| Build's sessions                    | `implement-products.ts`         |
| Mimic's and a team step's turns     | `try-turn.ts`                   |
| The start and restart control       | `check-control.ts`              |
| What the card changes, for Mimic    | `changed-products.ts`           |
| What the prompt says about products | `copy-products.ts`              |
| Sieve's try-out in a copy of main   | `try-copy.ts`                   |

- The restart control is a local address and a token in the session's
  environment; the prompt gives the commands and the product ids. It accepts no
  port, process, command or path, and runs one start or restart at a time.
  `POST <url>/start/<id>` starts, `POST <url>/<id>` restarts.
- A product set never to be started (`start: "never"`) is meant to run by
  itself, so finding it running is not a failure.
- Tests: `implement-products.test.ts`, `factory-check-restart.test.ts`,
  `on-demand-products.test.ts`, `copy-servers-fresh.test.ts` and
  `copy-servers.test.ts` in
  `packages/server/test/`.

**Why:** cards
[722](https://github.com/danielplan/software-factory-core/issues/722),
[802](https://github.com/danielplan/software-factory-core/issues/802),
[844](https://github.com/danielplan/software-factory-core/issues/844) and
[968](https://github.com/danielplan/software-factory-core/issues/968).
