---
status: partly superseded by 1275
date: 2026-12-28
decision-makers: the maintainer
---

# The owner's own browser needs no letting in

[Knowledge base](../index.md) · [Decisions](index.md)

## Context and Problem Statement

Since [decision 1221](1221-only-a-browser-let-in-presses.md) each browser had
to be let in once, also on the owner's own computer. Connect opened only the
default browser, so in any other one its bar never went. The owner wants to use
Kobble on localhost straight away. How, without an agent pressing Merge?

## Considered Options

- Every program on the computer presses again: an agent with a shell could.
- Every agent's shell is kept from Kobble's address: each program that runs
  agents needs its own way, and one that is forgotten can press.
- Kobble asks the computer which program is at the other end of the connection.

## Decision Outcome

Chosen: the last. An installed browser gets the page key by itself, unless
Kobble or anything it started opened it, or it runs steered (headless, remote
debugging, a profile made for it), or on Linux it has another view of the disk
than Kobble, as everything from an agent's closed shell has. The key and the tickets of decision 1221
stay, for every browser Kobble does not know.

### Consequences

- Good: the owner sees no bar on their own computer, in any usual browser.
- Good: a script, and the browsers agents test with, still press nothing.
- Bad: a browser that is not on the list still shows the bar, and on Linux one
  installed as a Flatpak or a Snap.
- Bad: a program that steers the owner's own open browser presses as the owner.
  It could before too, once that browser was let in.

## More Information

[Connected browsers](../features/everywhere/connected-browsers.md).
