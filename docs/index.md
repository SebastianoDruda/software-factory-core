# Kobble's knowledge base

**Type:** Index · Answers: where is the page I need?

Kobble is a software factory that runs on a team's own computer, next to its
code. Signals come in, ideas are explored and prototyped with kobolds (Kobble's
AI agents), and the builder turns the agreed version into a pull request.

This repository is Kobble's core. This knowledge base explains how it is built
and why, the same way every company's factory keeps its own: in folders named
like the parts of the Docs page, with decisions as numbered
[MADR](https://adr.github.io/madr/) records. A page says what is true **now**.
To add or change a page, follow
[maintaining the knowledge base](guides/maintain-the-knowledge-base.md).

## New here?

1. Read [what Kobble is](built/what-kobble-is.md) and
   [how Kobble is built](built/how-kobble-is-built.md).
2. Follow [your first change to Kobble](guides/first-change-to-kobble.md)
   once, from a branch to a pull request.
3. Read the [repository's rules](built/conventions/repository.md) and
   [AGENTS.md](../AGENTS.md).

## Find the right page

| You want to…                                                | Start here                       |
| ----------------------------------------------------------- | -------------------------------- |
| Know how the page looks, and why                            | [Design](design/index.md)        |
| Look up what an area of Kobble does                         | [Features](features/index.md)    |
| See how the parts fit together: plugs, kobolds, conventions | [How it's built](built/index.md) |
| Get a task done, or make a first change                     | [Guides](guides/index.md)        |
| See which choices were made, with the options and reasons   | [Decisions](decisions/index.md)  |
| Avoid a trap someone already met                            | [Lessons](lessons/index.md)      |

## The project's own documentation

These pages stay outside this folder and stay the source for what they cover:

- [README](../README.md): what Kobble does and how a company starts with it.
- [AGENTS.md](../AGENTS.md): the rules for anyone working in this repository.
- The blueprints: [the server](../packages/server/BLUEPRINT.md) and
  [the page](../packages/dashboard/BLUEPRINT.md), what each must keep and
  what still differs from its kit.
- The kits' rules: `packages/kits/rules/`, one folder per kind of product.
- The skills and guides the kobolds follow: `packages/skills/skills/` and
  `packages/skills/guides/`.

## Reading order for a new task

1. This index, then the [feature](features/index.md) the task touches.
2. [How Kobble is built](built/how-kobble-is-built.md), the blueprint
   of the half you change, and its [conventions](built/conventions/index.md).
3. The [lessons](lessons/index.md), and any
   [decision](decisions/index.md) the feature page links.
4. The code, starting from the folder the feature page names.
