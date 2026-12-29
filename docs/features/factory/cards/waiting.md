# How a step waits

[Knowledge base](../../../index.md) · [Features](../../index.md) · [Factory](../index.md) · [Cards](index.md)

**Type:** Reference · Answers: when does an agent's `wait_for` come back?

It comes back as soon as what was named happens, or after the time asked, and
says what is there then.

- **All quiet.** A wait for words also ends once neither the page nor the apps'
  lines have changed for 90 seconds, and says so. The agent looks, and waits
  again when the work goes on. A running clock or "3 min ago" is no change.
- **Work that keeps the page or the lines changing** is waited for as long as
  asked, and so are waits on a card's column and on an address.
- **A card** is one of the team's board, looked at every 15 seconds. For a
  card of a demo the agent made, it names the demo project's folder (`demo`):
  that demo's board is read, every second. Only the copy's own demos
  (`<copy>-demo…`) with a board kept on this computer are accepted; anything
  else is refused, with how to wait on the demo's page instead.
- **Only a time** is a pause of at most 30 seconds, for example while an app
  reloads.
- **An address** where nothing accepts the connection is given up after
  1 minute; an app that is only slow to answer is waited for.
- **What the apps last wrote** comes with a wait on a page or an address that
  gives up.
