---
status: accepted
date: 2026-12-26
decision-makers: danielplan
---

# 1106: The pages a change concerns are those that name its files

## Context and Problem Statement

A change in one place left other pages saying the old thing. The check that
every code change also touches a page was taken out, as any page satisfied it
([0990](0990-the-factory-guides-and-stuck-only-when-needed.md)). How do Build
and Mimic learn which pages to read again, without a form and without a new
reason for a card to stop?

## Considered Options

- The paths pages already write in backticks, turned around.
- A list per page of what it describes.
- An agent that compares the docs with the app for every card.

## Decision Outcome

Chosen: the paths already written. They cost nobody anything to keep, and the
docs check already proves they exist.

A named folder first counted whenever a changed file was in it. Over the last
merged cards of this repository most listed pages then had nothing to do with
the change: pages naming the page's translations or the factory's own folder
were listed for every card. A folder now counts only when the change touched
at least a quarter of its files.

### Consequences

- A page that names no file is not found, nor is one that names only a large
  folder.
- Pages that name a file many things pass through are listed often.

## More Information

[What a change makes untrue](../reference/features/factory/nothing-untrue-or-lost.md).
