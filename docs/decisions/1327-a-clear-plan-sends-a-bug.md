---
status: accepted
date: 2026-12-29
decision-makers: the maintainer
---

# A clear plan sends a bug to Bolt, whatever Sieve called it

[Knowledge base](../index.md) · [Decisions](index.md)

## Context and Problem Statement

With **Fix clear bugs** on, almost no bug went to Bolt by itself. Only a bug
Sieve had called clear and seen could go, and every issue counted as written by
a person, also those Kobble's own agents file with the owner's account.

## Considered Options

- Keep the rule of [1279](1279-signals-sort-themselves.md).
- Let Sieve's "small" bugs go too.
- Let Doodle's plan decide.

## Decision Outcome

Chosen: the third. A bug goes by itself when Doodle's plan for it is clear:
planned without questions, the cause known or a guess with a check, the fix in
this project, the words unchanged since. Sieve's label and whether Sieve saw it
no longer decide. Doodle says how sure it is in a field of its answer, never in
words the code searches.

An issue holds a bug back only when somebody outside the team wrote it: neither
the signed-in account nor somebody who may write to the repository, as the code
host says. A board can be public, and a stranger's text could lead to a clear
plan for something harmful. For the same reason a bug only users told of still
needs Sieve to have seen it.

The full list is in [by itself](../features/signals/sieve-by-itself.md). This
replaces what [1279](1279-signals-sort-themselves.md) says may go.

### Consequences

- Good: what is obvious is built without a tap.
- Bad: a bug may be built that nobody has seen; Bolt has to make it happen
  first, or stop.
- A tracker that cannot say who may write (Jira) keeps bugs from issues
  waiting.

### Confirmation

`auto-bugs.test.ts`: one test for each way it goes and waits.
