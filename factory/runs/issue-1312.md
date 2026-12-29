# A Kobble behind the project now waits instead of failing cards

When the project on main records a newer Kobble version than the one running, cards wait with their work kept, and say what to do. Any newer version counts, a small one too.

A card not yet taken, opened from To do:

![A card in To do saying this Kobble is older than the project's](issue-1312-todo.png)

A card you pressed Merge on, in Review:

![A card in Review waiting to merge, saying this Kobble is older](issue-1312-merge.png)

## Fixed while trying it

A card waiting to merge only said "Waiting to merge" and "Paused, it carries on by itself". Nobody would have known to update Kobble. It now says so, as in the second picture (also in German and Italian). The card's note on GitHub already had the message.

## Checked

- [x] A card in To do waits before Bolt takes it, and says so once

  Tried in the demo (card #48). Bolt did not start on it.
- [x] Merging one card waits the same way, also after a restart of Kobble

  Tried in the demo (card #922, pressed Merge twice in a row: one merge ran).
- [x] After Kobble is updated, the card carries on by itself

  I raised this copy's version to the project's and restarted: #922 merged and went to Done with no press. That stands in for a real update through the sidebar, which I did not press.
- [~] The project moves ahead while the checks run: the card waits and Bolt gets no findings

  Covered by a test, not seen in the running app.
- [~] Several cards merged together wait too

  Covered by tests, not seen in the running app.
- [~] With the same, an older or no recorded version, docs faults are reported as before

  Covered by a test. In the app I only saw a merge go through at the same version.
- [x] Kobble's log says why

  Seen: "Card waits: Kobble is older than the project's … (0.16.16) … (0.16.17)".

## Not covered

- Planning, sorting and prototypes on an old Kobble, as planned.
- Why that Kobble had not updated in the first place is still unknown.
- A Kobble already running without this fix cannot warn.
- I did not run the old version to see the original fault. The builder reports reproducing it before the fix.

## To try it yourself

The demo and a local git stood in for GitHub. In this copy's demo, #48 waits while Bolt is on, because the demo's main records 0.16.17. Bolt is switched off again.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
