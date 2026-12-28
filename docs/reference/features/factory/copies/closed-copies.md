# Closed copies: nothing made up reaches the outside

[Knowledge base](../../../../index.md) · [Reference](../../../index.md) · [Features](../../index.md) · [Prototypes](../../planning/prototypes/prototypes.md) · [Try it](../checks/try-it.md)

**Type:** Reference · Answers: what can a prototype or a trial copy reach, which settings does it get, when is the AI real, and how is a made-up situation loaded?

A prototype, and a copy whose products the factory starts to try them, reaches
only this computer. Outside services are made up there, and so is the AI, unless
the AI is what is being tried.

Such a copy is called a **closed copy**: a prototype, or the products started for
Build, for Mimic tries it, for Sieve's try-out and for your **Try it**.

## What is refused

| Reaching                                              | Allowed?                   |
| ----------------------------------------------------- | -------------------------- |
| This computer                                         | Yes                        |
| The service of a [key for trying](../factory-keys.md) | Yes, in a trial copy       |
| The AI's services, with the real AI switched on       | Yes                        |
| Package managers and install scripts                  | Yes, so a copy can install |
| Anything else from a Node program                     | No                         |

A refusal is one sentence: which service, that it needs a made-up twin, and
where the example to copy is.

Not covered: programs that are not Node (curl, `claude`), UDP, and what a page
loads by itself in the browser (a map, a font). A
[phone simulator](../checks/phone-simulator.md) is closed off by a proxy
instead.

**Doodle's shell** is closed the same way for the apps it starts itself in its
copy. A script of its own, not the app, reaches out when started with
`NODE_OPTIONS=` in front; Doodle's `curl`, web search and installs always can.

## Settings

- **A prototype** gets only what a program needs to run, not your keys or
  sign-ins. With the real AI switched on, the AI's settings pass too. The
  [mock server](../../planning/prototypes/mocks.md) beside it is closed the same
  way.
- **A trial copy's** settings files are never yours
  ([copy settings](copy-settings.md)).
- **Files in your home folder** stay readable.

## The AI

It is made up unless how it behaves is what is tried. Who switches the real one
on:

| Who             | When                                                |
| --------------- | --------------------------------------------------- |
| Bolt and Mimic  | When the card is about how the AI behaves           |
| Your **Try it** | When the card's situation asks for "real AI"        |
| Doodle          | When it runs a prototype with the real AI asked for |

A program reads the switch as it starts, so a running product has to start
again after it.

## Situations

A situation is a set of made-up data a product can be put into. A backend made
from the starter loads one into its running copy:

```
npm run situation -- <key>
```

An unknown name lists them. **Try it** uses the same command. The real product
refuses it. What would have been sent is on `/api/outside`.

## For agents

| What                   | Where                                                                       |
| ---------------------- | --------------------------------------------------------------------------- |
| The settings of a copy | `closedEnv`, `prototypeEnv` in `packages/server/src/outside/closed-copy.ts` |
| The refusal            | `packages/server/src/outside/guard.ts`                                      |
| Starting the products  | `packages/server/src/extensions/factory/builder/copy-servers.ts`            |
| The simulator's proxy  | `packages/server/src/extensions/factory/phone/door.ts`                      |
| The starter's twins    | `packages/kits/starters/nestjs-backend/src/outside/`, such as `email.ts`    |

- **The guard** is loaded into every Node program there by `NODE_OPTIONS`
  (`--import`), and refuses where a TCP or TLS connection starts. The hosts of
  keys for trying are in `FACTORY_REACH`.
- **A product is told** `FACTORY_OUTSIDE=made-up` and `FACTORY_COPY`. The
  backend starter picks its made-up twins only when both are there.
- **The AI switch** is the file `factory/scratch/real-ai` in the copy, read when
  a program starts. Switched off, `ANTHROPIC_BASE_URL` and `OPENAI_BASE_URL`
  point nowhere (an address on this computer stays), which also stops an AI
  program that is not Node. Removing the copy removes the switch.
- **Situations** are in `prototype-world/<key>.json`. The first message to Build
  and to Mimic says "You can start with: …" when a product has them.

Checked by tests: `closed-copy.test.ts`, `copy-products-ai.test.ts`, and the
starter's `test/outside.spec.ts` and `test/situation.spec.ts`.

**Why:** [Kobble closes the copies it starts](../../../../decisions/0993-kobble-closes-the-copies-it-starts.md).
