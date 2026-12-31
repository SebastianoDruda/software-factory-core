---
status: accepted
date: 2026-12-31
decision-makers: the maintainer
---

# Every app meets one contract and uses one set of tools

[Knowledge base](../index.md) · [Decisions](index.md)

## Context and Problem Statement

A factory should build any kind of app. What costs most is proving that a change
works, and cards stopped for reasons outside them: two apps on one computer
used different versions of Playwright, and installing one took the other's
browser away. When main could not be set up, each card tried to repair it alone.
What must be the same for every app, and what stays free?

## Considered Options

- One stack for every app.
- Nothing shared: each app says how it is built and checked.
- One contract for every app, a kit for each kind of app, and the app's own part.

For the tools: one tested set for each Kobble release, a container for each card,
or building in the cloud.

## Decision Outcome

Chosen: the third. Every app can be set up, started, put in a situation, used by
an agent and proven. How it is built is its kit's and its team's. An existing app
meets the contract, not the kit's structure.

The tools are one set, tested with each release. It works on every system, also
for phone apps, and needs nothing else installed. A container for each card may
become a setting later, for an app that needs special system software.

A card waits only for what it needs itself. Setting up and starting are needed by
every card, so their repair comes first, on one card. A check that fails on main
is repaired first too, but the other cards go on past it, as before.

Shipping is left out for now.

### Consequences

- Good: a missing browser or a broken main stops no card for a person.
- Good: a new tool version is tried by each project's own checks first.
- Bad: an app cannot take a newer Playwright before the next Kobble release.
- Bad: a start that fails only because the computer is very busy makes a repair
  card for nothing; Bolt then finds it works and closes it.
