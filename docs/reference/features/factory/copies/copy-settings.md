# A copy's own settings

[Knowledge base](../../../../index.md) · [Reference](../../../index.md) · [Features](../../index.md) · [The builder's checks](../checks/factory-checks.md)

**Type:** Reference · Answers: which settings does the builder's session in a working copy have, where does a copy's settings file come from, and what is the builder told when a product has none?

A working copy never gets your settings files. It makes its own from the
examples the project keeps, and Bolt's session gets the copy's settings, so its
scripts reach the copy's own database and never yours.

## Where a settings file comes from

A copy makes `.env` from `.env.example`, `.env.sample` or `.env.template`.
Others work the same way, such as `.env.test` from `.env.test.example`. Each
time the copy is made ready for its card, these files are made afresh.

## What the session gets

- **Each product's copy settings,** such as its database name and data folder,
  and its [own ports](copy-start.md).
- **The copy's place,** its folder and its ports, **and the test settings.**
  These win when a name is in both.

## When a product has no example

If git ignores a product's `.env` and there is no example, Bolt is told which
file is missing and not to look for yours. It is asked to add to the card's page
that the team should add an example. Only `.env` is looked at.

## For agents

| What                   | Where                                                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------------------------------- |
| Files from examples    | `packages/core/src/copies/settings-files.ts`, used by `Workspace`                                             |
| The session's settings | `builderEnvOf` and `withMissingSettings` in `packages/server/src/extensions/factory/builder/copy-settings.ts` |

The settings are `copyEnv` and `extraPorts` (products' copy settings),
`checkEnv` (test settings), `FACTORY_COPY` and `FACTORY_PORT` (the place).

Checked by tests: `copy-settings.test.ts` and, in the core,
`copy-example-names.test.ts`.

**Why:** [the core overwrites what it owns](../../../../decisions/0015-the-core-overwrites-what-it-owns.md).
