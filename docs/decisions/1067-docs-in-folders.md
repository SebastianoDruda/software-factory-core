---
status: accepted
date: 2026-12-26
decision-makers: the maintainer
---

# Docs in folders by area, with overviews written from the pages

[Knowledge base](../index.md) · [Decisions](index.md)

## Context and Problem Statement

Over 90 feature pages and 45 lessons lay in two flat folders. A person could
not find a page without searching, and an agent read one long table. The
table was kept by hand, so it repeated the pages and two cards adding a page
clashed on it.

## Considered Options

- Keep the flat folders and group the table by hand.
- Folders by area, each with an index kept by hand.
- Folders by area, each with an overview written from its pages.

## Decision Outcome

Chosen: the third. Folders are named like Kobble's sidebar. An index with a
mark has its list written by `check-docs --write`, as the list of decisions
is: heading and `Answers:` line come from the page, only the order is chosen.
Pages over the size limit were split by subject on the way, so that each
answers one question.

### Consequences

- Good: a person or an agent opens only the folder and page it needs.
- Good: two cards that each add a page do not clash on a list.
- Good: a project with flat docs is left as it is.
- Bad: a page's line in an overview is its `Answers:` question, often longer
  than the old hand-written line.
- Bad: links from outside the repository to old pages no longer work.

## More Information

[The knowledge base](../reference/features/everywhere/knowledge-base.md).
