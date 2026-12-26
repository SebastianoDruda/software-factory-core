# Reading the board

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Features](../index.md) · [The Factory](factory.md)

**Type:** Reference · Answers: how often is the board read, and what does that cost of GitHub's limits?

## When it is read, and what it costs

The board is read every five minutes, and at once after the factory's own
actions. When the code host has live events (`live`), they come as they
happen (a few seconds apart make one reading), and the timed reading is
only the fallback, every fifteen minutes: GitHub's through
`gh webhook forward`, with no public address needed
(`packages/server/src/extensions/github/live.ts`). A card moved on a
personal account's board, whose moves GitHub does not send, shows with the
next reading.

Every factory on a computer asks GitHub as the same account, and they share
its hourly limits (5,000 GraphQL points, 5,000 REST questions, 30 searches a
minute), so a reading asks little. The board's items, with when each issue
last changed and what is left of the limit, come in one question (about two
points per hundred items); a card's text and comments are read again only
once it changed; the pull requests of all cards come from one listing, and
what was said on one is read again only once it changed. Who is signed in
is remembered for an hour, and the feedback board's search for five
minutes. One factory with about twenty cards at work and the builder busy
asks about 250 points and 50 REST questions an hour (idle: under 40 points),
so three or four factories run side by side well within the limits. When
less than a fifth is left, the timed readings come every thirty minutes
until the limit fills up again (signals and the factory's own actions
still read at once), and the board says so. When GitHub refuses for now,
the board waits until the limit opens again (GitHub's own word, or a
quarter of an hour) and says until when
(`packages/server/src/extensions/github/limit.ts`).
