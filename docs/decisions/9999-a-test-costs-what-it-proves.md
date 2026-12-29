---
status: accepted
date: 2026-12-29
decision-makers: the maintainer
---

# A test costs what it proves

[Knowledge base](../index.md) · [Decisions](index.md)

## Context and Problem Statement

Every card waits for all tests before it merges. That took 11 minutes on a quiet
Mac and up to 39 on a busy one. Meanwhile another card often merged first, and
the tests began again. Twenty test files took almost half of the processor
time measured, mostly for setup.

## Considered Options

- Run fewer tests before a merge: it saved nothing
  ([decision 1163](1163-tests-run-where-they-find-something.md)).
- Give slow tests more time.
- Make each test pay only for what it proves.

## Decision Outcome

Chosen: the third, by
[four rules](../lessons/testing/tests-that-cost-what-they-prove.md). How much of
the code the tests reach is checked before a release, not on each card.

### Consequences

- Good: a card waits less, and a busy computer makes fewer false reds.
- Bad: a drop in tested code shows only when somebody looks before a release.
