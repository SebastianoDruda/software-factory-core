---
status: accepted
date: 2026-12-26
decision-makers: the maintainer
---

# The design guide's examples are Markdown, built into Kobble

[Knowledge base](../index.md) · [Decisions](index.md)

## Context and Problem Statement

The Docs page shows the design guide with its components drawn. The kobolds
read the same pages. The page shows whichever project is open, and a
project's files must never run in it.

## Considered Options

- Examples as code in the page, beside the Markdown.
- Run the examples of the open project's docs in a frame.
- Examples written in the Markdown, compiled when Kobble is built.

## Decision Outcome

Chosen: the third. There is one source, what the page draws is what a kobold
reads, and no code from a project's docs is run. A block is found by its
code; one the running Kobble does not know shows as code.

### Consequences

- Good: a broken example, or a component without one, fails a test.
- Good: another project's docs are only ever text.
- Bad: only Kobble's own examples are drawn.
- Bad: an example changed on disk is drawn after Kobble is built again.

## More Information

[The Docs page](../reference/features/everywhere/docs.md).
