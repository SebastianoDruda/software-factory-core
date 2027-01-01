# A copy's own settings

[Knowledge base](../../../index.md) · [Features](../../index.md) · [Bolt's checks](../checks/factory-checks.md)

**Type:** Reference · Answers: which settings does Bolt's session in a working copy have, why not the ports, where does a copy's settings file come from, and what is Bolt told when a product has none?

A working copy never gets your settings files. It makes its own from the
examples the project keeps, and Bolt's session gets the copy's settings, so its
scripts reach the copy's own database and never yours. Port settings are the
exception: Bolt is told their values, so tests run as they do outside a copy.

## Where a settings file comes from

A copy makes `.env` from `.env.example`, `.env.sample` or `.env.template`.
Others work the same way, such as `.env.test` from `.env.test.example`. Each
time the copy is made ready for its card, these files are made afresh.

A settings file your project commits wins over its example: the copy has it as
its branch does, and a change that was never committed is put back. While main
is being merged in, it is as the merge has it, and one that clashes is left for
Bolt to settle.

## When one product talks to another

Where such a file holds the usual local address of one of your products
(`localhost` or `127.0.0.1` with that product's port), the copy writes its own
address there instead. So a screen reaches the copy's server, and the server's
list of allowed screens names the copy's screen. You declare nothing for this.

- Outside addresses, other computers and bare numbers (`PORT=3000`) stay.
- Lines that are comments stay.
- A settings file your project commits stays as it is.
- Your own settings files and your running app are not touched.
- This also holds for **Try it**, for the copy
  [**Run the checks**](../checks/run-the-checks.md) tries in, and for the copy
  Sieve tries a bug in.

A setting that is in no settings file can name another product in `product.json`:
`copyEnv` for the running product,
[`checkEnv`](../checks/checks-side-by-side.md) for its tests. Both take
`{port:<id>}`, `{address:<id>}` and `{port:<id>:<SETTING>}` (one of its
`extraPorts`), filled in with the ports the copy starts that product on.

## What the session gets

- **Each product's copy settings,** such as its database name and data folder.
- **The copy's place,** its folder and its ports, **and the test settings.**
  These win when a name is in both.

## Port settings

These are a product's extra ports, and copy settings that are a port or a web
address on this computer with one (`{port:api}`,
`http://localhost:{port:api}`). The session does not get them, because every
test Bolt starts would read them and fail for where it runs. Bolt's
instructions name each with its value, to put in front of a command that starts
a product or calls its server, not in front of tests. A database's name or
address is not a port setting.

The servers Kobble starts in the copy get [their own ports](copy-start.md) as
before.

## When a product has no example

If git ignores a product's `.env` and there is no example, Bolt is told which
file is missing and not to look for yours. It is asked to add to the card's page
that the team should add an example. Only `.env` is looked at.

## For agents

| What                      | Where                                                                                                                             |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Files from examples       | `packages/core/src/copies/settings-files.ts`, used by `Workspace`                                                                 |
| Other products' addresses | `settingsForCopy` in `packages/server/src/extensions/factory/builder/copy-addresses.ts`, run by `Workspace`'s `onSettings`        |
| The session's settings    | `builderEnvOf`, `withPortSettings` and `withMissingSettings` in `packages/server/src/extensions/factory/builder/copy-settings.ts` |

The settings are `copyEnv` and `extraPorts` (products' copy settings),
`checkEnv` (test settings), `FACTORY_COPY` and `FACTORY_PORT` (the place).

Checked by tests: `copy-settings.test.ts` and, in the core,
`copy-example-names.test.ts`, and `copy-addresses.test.ts` for the addresses.

**Why:** [the core overwrites what it owns](../../../decisions/0015-the-core-overwrites-what-it-owns.md).
