# One session at a time

[Knowledge base](../../index.md) · [Features](../index.md) · [The Factory](factory.md)

**Type:** Reference · Answers: what keeps two sessions from working on the same card and its folder, and when does a card end without one?

A project has one Kobble, and on one computer one job at a time works on a
card. A card whose work is already on main goes to Done without a session.

## When you start a second Kobble

It does not start on the project. It says **"Kobble is already running on this
project, at …"**, with the address to open. You see it in the terminal when you
run `software-factory` in the project, or on the project's entry in a Kobble
that serves several projects.

## When two jobs want one card

A job claims its card for as long as it works: every agent session, the tests
and saving the work. Meanwhile no other Kobble on this computer takes the
card's folder away. Trying a bug out claims its own copy the same way.

The next job waits, and its activity line says so. A waiting build then starts
nothing: the board is read again, and it starts from what the card says then. A
waiting merge goes on once it has the claim.

A claim left behind is taken over when its process is gone, or after ten
minutes without a sign. Before a build goes on, programs still running in the
card's folder are stopped.

Between computers, a card belongs to one factory
([taking over a card](cards/taking-over-a-card.md)).

## When a step ends

A step on a card ends passed, failed, stopped or cut off. Either way, Kobble
then stops what still works in the card's folder or carries a mark of a session
that worked there, and starts no more agent sessions for that step. **Resume**,
**Retry** and a planned retry begin the step again. When something had to be
stopped, the step's line in [History](factory-history.md) says which session,
what it was last at and whether it left changes. The products the factory
started for trying are not sessions and keep running.

After a restart, no job starts until the sessions the last Kobble left are gone. What had to be stopped then is named in
History under the first step the card takes afterwards, as left from before the
restart.

On Windows, sessions are not marked, and a program is not found by its folder:
there, only what Kobble started itself is stopped.

## When a card has nothing left to build

A card in To do goes straight to Done, with no new word from you, when:

- its pull request is merged; or
- it was built before, and all the work on its branch is on main, through
  another branch, a squash or a picked commit.

Work that was reverted does not count, nor does a branch that never had work of
its own. To have something still built, say what in a comment and move the card
to To do.

A card whose problem a later change may have fixed is looked at by Bolt first.
When there is nothing to do, it goes to Done.

## For agents

| What                      | Where                                                           |
| ------------------------- | --------------------------------------------------------------- |
| The running Kobble's note | `packages/server/src/owner/running.ts`                          |
| Claims on this computer   | `packages/server/src/extensions/factory/builder/job-claims.ts`  |
| Before a card is taken    | `packages/server/src/extensions/factory/builder/take-guards.ts` |
| "Is its work on main?"    | `packages/core/src/copies/on-main.ts`                           |

- The note is `factory/settings/running.json`. It counts only while its process
  is there and its port does not refuse a connection (a slow answer counts), so
  a crash holds nobody back.
- A claim is a file in `claims/` in the copies' folder.
- A Kobble older than these claims does not see them.

Tests: `one-session.test.ts`, `running-kobble.test.ts`, `keep-running.test.ts` and
`take-step.test.ts` in `packages/server/test/`.
