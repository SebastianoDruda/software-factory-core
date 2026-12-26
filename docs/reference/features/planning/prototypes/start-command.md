# The command that starts a prototype

[Knowledge base](../../../../index.md) · [Reference](../../../index.md) · [Features](../../index.md) · [Prototypes](prototypes.md)

**Type:** Reference · Answers: how does the factory get a project's app to start in a copy?

## What it does

- **A project with no start command needs no setup.** While the first prototype
  is made, the factory's helper (not a kobold of the team) works out how to start the app, from its own reading of
  the project (its guide, `packages/skills/guides/prototype-start.md`), and
  the factory tries it in the prototype's copy: it must print
  `FACTORY_URL=…` and that address must answer. Only a start that came up is
  kept, straight away and for the whole team, in `factory.json` under
  `prototype.start`, marked `"by": "tinker"` (the mark's name stays as it was; a start the team
  wrote has no mark: the helper does not rewrite it, the builder keeps it,
  below). A start that fails goes back to the helper with what it printed,
  three tries in all. Logins, passwords and outside services are never the
  reason: it makes them up. No person is asked
  for anything.
- **The board shows the page the change is on, so the start command signs
  the prototype in and lets it be framed.** The board opens a version on its
  `Opens at:` page, with no cookies of its own, in a frame of another
  address. Before photographing a version, the factory asks that page
  (`inTheWay` in `prototypes/in-the-way.ts`): when it sends to a sign-in page, or
  says it may not be framed (`X-Frame-Options`, a `frame-ancestors` naming
  no other address), the prototype carries one line saying so, for whoever
  keeps the start command.
- **The demo every prototype starts from** is named in `factory.json` as
  `prototype.demo`, a place in the project (`examples/acme` for Kobble's
  own factory): its parts set up, made-up data, a made-up person signed
  in. Doodle is told where it is: what a change needs that the demo lacks
  goes there, in the prototype's copy, so the build carries it and the next
  prototype starts with it (decision 0055).
- **Start over, and the setup the factory keeps** (decision 0055):
  [Start over and the prototype setup](start-over.md).
