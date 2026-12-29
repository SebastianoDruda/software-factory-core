# Doodle remembers what you like

While you plan, Doodle now keeps where the product is heading and what you say it won't do, with why, and how you like things built. A clear statement is written down at once. When a new idea goes against one of these lines, it says so and asks whether the line still holds.

![Two statements kept as Remembered notes](issue-1286-remembered.png)

![A later talk: asked for a phone app, Doodle brings up the earlier "no"](issue-1286-asks.png)

![The answer changed: the old line is rewritten and the look goes to the button's page](issue-1286-changed.png)

## Tried with the real Doodle, in the demo project

- [x] "We won't build a phone app of our own, the web is enough", said while planning, showed as a Remembered note with its why
  It was written during the first reply, into `factory/memory/direction/web-only.md`.
- [x] "We always want standard ready-made parts" went to `taste/building.md`
- [x] "I'd take the button, drop the email idea. Hmm, maybe no gift cards?" wrote no "no"
- [x] A new talk asking for a phone app: Doodle said "Your team noted earlier that there will be no phone app of its own…" and asked whether that still holds
- [x] After "that no longer holds", the same file held one rewritten line, not a second one
- [x] "Buttons that remove something are never red" was written into the button's design page
- [x] In a public project, `direction/` stays on the computer until the README says `May be shared: direction/`
  Checked by a test, not by hand. The demo counts as private, so there it was shared.
- [ ] The same in a chat with the `plan` skill
  Not tried. It reads the same page on remembering.

## Besides

- The memory's README names `direction/`. New projects get the line; existing ones get it with the upgrade. A README whose list of folders was taken out is left to you, with one line saying what to add.
- The core's version goes to 0.16.16, because the upgrade step belongs to the next release.
- The "Private notes from before" part of the shared-memory docs page moved to its own page, to stay under the size limit.
- Built on #1278, which reached main while I was working.
- Corrections on finished work are unchanged: they still reach planning once that ticket is merged. The card left that open, and you had said finished work stays as it is.
- Doodle follows written instructions here; nothing forces it to write or to read `direction/`. It did both in these talks.

In the demo project I added two design pages, the `direction/` line in its memory README (one local commit), and two explorations, X-7 and X-8.
