# Doodle remembers what you like

While you plan, Doodle now keeps where the product is heading and what you say it won't do, with why, and how you like things built. A clear statement is written down at once. When a new idea goes against one of these lines, it asks whether the line still holds.

![Asked for gift cards in a later talk, Doodle brings up the earlier "no"](issue-1286-asks.png)

![Changed your mind: the old line is rewritten, not doubled](issue-1286-changed.png)

![What I'll remember, before handing off](issue-1286-summary.png)

## One thing I found and fixed

A note could read just "Remembered: Said by the team, December." Doodle had put the actual "no" into the file's title, and notes never show titles. It is now told to write the whole sentence under the title. After the fix, the three new lines I got all read in full:

![Notes that say what was kept](issue-1286-remembered.png)

## Tried with the real Doodle, in the demo project

- [x] A clear "no" is kept, also when you leave at once
  I said "we won't ever sell gift cards" and closed the tab after a second and a half. The line was in `factory/memory/direction/` shortly after.
- [x] A later talk asking for it brings the line up and asks whether it still holds
- [x] A change of mind rewrites the same line
  "Home delivery: that no longer holds" changed the one file.
- [x] A doubt writes nothing
  "Maybe no printed menu too? not sure" left no line.
- [x] How you like things built goes to `taste/`
- [x] "Forget it" takes a line out, also pressed twice in a hurry
- [x] Kept lines show under "What I'll remember", and a forgotten one doesn't
  The plan in that talk still said "no cash on delivery", which I had said in it and then pressed Forget it on.
- [x] In a public project, `direction/` stays on the computer until you allow sharing
  Checked by tests, not by hand. The demo project counts as private.
- [x] Projects that already have a memory get the `direction/` line with the upgrade
  Checked by a test.
- [ ] The same in a chat with the `plan` skill
  Not tried. It reads the same page on remembering. To try it, plan something in a chat and say "we will never do X".

## Good to know

- Doodle follows written instructions here; nothing forces it to write or to read these lines. It did in every talk I tried.
- Corrections on finished work are unchanged, as you chose.
- In the demo project I made three explorations (Christmas bundle, Gift cards, Easier ordering for offices) and a few memory lines. The builder stayed off.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fplanning%22%2C%22setUp%22%3A%22an%20exploration%20with%20the%20idea%20%5C%22Let%20people%20buy%20a%20gift%20card.%20To%20be%20clear%3A%20we%20will%20never%20do%20home%20delivery%2C%20we%20have%20no%20drivers.%5C%22%22%7D -->
