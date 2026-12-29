---
status: accepted
date: 2026-12-27
decision-makers: the maintainer
---

# What breaks only in a built page is found on the card, not before the release

[Knowledge base](../index.md) · [Decisions](index.md)

## Context and Problem Statement

Every card Doodle drew broke in the released Kobble only: the build shortens
names, and everything before the release ran the page from its sources. The
repair (card 1124) added a check that opened the built page before a release
was published. By then every card is merged, and one mistake holds up all the
others.

## Considered Options

- Check the built page before publishing.
- Try every card that changes the page on the built page, and check it there.
- Both.

## Decision Outcome

Chosen: on the card only. Try it opens the built page, from the first look to
the last, and the check runs as Try it begins, so the card that caused a
mistake repairs it. Publishing gets no step of its own for it.

The core knows nothing of Kobble's page: a product says so in its
`product.json` (`tryBuilt`: the folders that set it off, the settings its copy
gets, the check).

### Consequences

- Good: a mistake is repaired while its card is being worked on.
- Bad: two cards that each work alone and break together, and a file missing
  from the finished package, are not found.
- Bad: Try it takes longer on a card that changes the page.
- A failure that also shows without the card's change (main, or this computer)
  does not send the card back: the card carries on and one card tells the
  owner. Holding every card until it is fixed was not chosen, as the other
  checks don't either. So a new break that looks exactly like the existing one
  goes unnoticed until then.

### Confirmation

`try-built.test.ts`: a failing check goes back to Build before Try it is
asked, unless it fails the same way without the card's change.
