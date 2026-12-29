# Sieve tries a bug out

[Knowledge base](../../index.md) · [Features](../index.md) · [Sieve](sieve.md)

**Type:** Reference · Answers: when does Sieve try a bug out in the running product, what does it show, and what does it never do?

## What it does

When somebody presses **Let Sieve try it out** on a **bug**, Sieve opens the
product in a copy, does what the person did and writes down what it found, so
the team reads a bug that has been seen, not a guess from the words and the
code. How it goes about it is its own choice; the team decides about cards. The
code is `packages/server/src/extensions/signals/try-out.ts` (the queue and the
limits), `try-out-converse.ts` (Claude), `try-out-read.ts` (its answer read
into a result), the guide `packages/skills/guides/try-out.md` and, on the page,
`packages/dashboard/src/extensions/signals/try-out-*.tsx`.

## When it runs

- **When a person asks**, and by itself for a clear bug while **Sort and
  plan** is on ([by itself](sieve-by-itself.md)). A bug with
  a result has **Let Sieve try it out again**. A wish or feedback is refused.
- **One at a time, in the background.** The rest wait their turn, and all of
  them wait while the builder is at work on a card (`work` plug's `busy`), so a
  build is never slowed. The team goes on with the ticket meanwhile.
- **Stop trying it out** takes a waiting one out of the line or ends the one at
  work; the ticket shows what it showed before. **Stop** on the row on top of
  Signals does that for all of them ([by itself](sieve-by-itself.md)). One that
  waits for the builder is let go at once.
- **One hour** (`TRY_OUT_LIMIT_MS`), which only catches a try-out that hangs.
  Sieve is then asked once, in the same conversation, to write what it has.
  Its guide does not mention it.
- A try-out left running when the factory stopped reads as "Could not try: the
  factory stopped"; one still waiting shows nothing.

## Where it runs

In a copy, never the live app: the Factory offers it through its `work` plug
(`inCopy`, `builder/try-copy.ts`), so Signals never reaches into the Factory.
It is Mimic's own start ([the copy](../factory/checks/feature-check-copy.md),
[the browser](../factory/checks/feature-check-browser.md)): a folder `tryout` beside the
builder's copies, clean from the newest main, its packages following main's
lock file, its products with a page started on the copy's own ports with the
made-up data and stand-ins Mimic uses, and a browser that saves in
the copy. Everything is stopped afterwards and what the try-out left in the
copy is cleaned away. Claude is read-only there (Read, Grep, Glob, the
browser): it never changes the product's code, and its pictures can only be
written into the copy's scratch folder. A product that does not start, or
whose packages do not install, is **Could not try**, with the launcher's words.

## What the signal shows

The result is kept on the thing in `signals/.sorting.json` (`tryOut`, core
`kobble/try-out.ts`), beside its quotes, which stay as they were. Its pictures
are in `kobble/signals/tryouts/<G-n>/`, on this computer like the quotes.

| Result            | Shows                                                                                  |
| ----------------- | -------------------------------------------------------------------------------------- |
| **Seen**          | the steps, what happened, what should, a picture                                       |
| **Not seen**      | what it tried and what it would need to know; the signal stays a bug, the team decides |
| **Could not try** | why (the product did not start, no account to sign in with); never shown as "Not seen" |

An answer Sieve gives that cannot be read is also **Could not try**. While
it works the row says "Sieve is trying it out" (or that it waits its turn)
with Stop. The row on top of Signals says "Sieve is trying out a bug" only
while one is; when bugs only wait, it says how many wait until Bolt is free,
and nothing on it moves. Sorting, planning and sending come first.

**Other bugs found on the way** are listed under the result as found by
Sieve. One becomes a signal only when the team presses **Add as a signal**
(a team note of type bug, marked `foundBy: "sieve"`); until then it is not a
signal.

## Giving it to Bolt

The try-out gives no cause and no file: only what was seen and what should have
happened. Only a person presses **Let Bolt fix it**, which puts the steps,
what happened and the pictures on the card (`try-out-card.ts`); the pictures
are copied to `factory/kobble/tryouts/<G-n>-<day>/`, which git keeps, and
linked as the board's card pages link pictures (they show once on the default
branch). Without a "seen" try-out the card says nobody has seen it, and Bolt
looks first. Bolt finds the cause when building
([decision 0921](../../decisions/0921-sieve-is-an-open-agent.md)).

## Checked and not checked

Checked by tests: the result states, the queue, the builder wait, Stop, the
limit, other bugs, the card text (`try-out*.test.ts` in the server,
`try-out.test.ts` in the core), the copy's start and tidying
(`try-copy.test.ts`) and the page's words (`try-out-words.test.ts`).
Not checked: how well the real AI tries a real bug, and a real copy
started by a real run: that rests on the guide and Mimic's start.
