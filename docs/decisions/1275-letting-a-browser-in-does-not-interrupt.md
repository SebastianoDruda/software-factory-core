---
status: accepted
date: 2026-12-29
decision-makers: the maintainer
---

# Letting a browser in does not interrupt

[Knowledge base](../index.md) · [Decisions](index.md)

## Context and Problem Statement

Since [decision 1268](1268-the-owners-own-browser-needs-no-letting-in.md) the
owner's usual browser is let in by itself, yet the bar "can look at Kobble, but
not press its buttons yet" still appeared: a tab asked once, when it loaded,
and one "no" stayed until a reload. It also stopped people where one tap should
be enough. How is a browser let in without anybody noticing, and without an
agent pressing?

## Considered Options

- A window or a question that asks the owner to allow a browser.
- Everything may press except known agents: an agent that hides where it came
  from could then merge a card.
- Keep who may press, and have the page ask again by itself.

## Decision Outcome

Chosen: the last. This changes decisions
[1221](1221-only-a-browser-let-in-presses.md) and 1268 in these points; the key,
the tickets and who may press stay.

- There is no bar and no Connect. A press refused for the key asks to be let in
  and is sent once more. The page also asks when the tab is looked at again and
  when Kobble is back.
- Only a press that stays refused says so, with the command that lets the
  browser in.
- On a Mac the system says which apps open web addresses. Only those in
  `/Applications`, the system's folders or the owner's `Applications` folder
  count, the last only with a signature Apple gave the maker.
- Windows gets the same check as Mac and Linux. A browser in the user's own
  folder needs a valid signature.
- Flatpak and Snap browsers on Linux stay on the command. Each has a view of
  the disk of its own, like an agent's closed shell. A closed shell can make the
  same `.flatpak-info` file, and what else could tell them apart (the Snap's
  AppArmor label, Flatpak's control group) is not on every system, so Kobble
  cannot surely tell the owner's from an agent's.

### Consequences

- Good: the owner presses and reads nothing about browsers.
- Good: a script, a steered browser and the browsers agents test with still
  press nothing.
- Bad: on Windows a browser that an agent started, and whose parent program has
  ended, is not told apart from the owner's. A Mac has the same limit for a
  browser opened through the system.
- Bad: the Mac's and Windows' lookups were written against what those systems
  document. The Windows one was not tried on a computer with Windows.

## More Information

[Connected browsers](../features/everywhere/connected-browsers.md).
