# A Kobble behind the project now waits instead of failing cards

When the project's main branch records a newer Kobble version than the one running, cards wait with their work kept, and say what to do. Any newer version counts, a small one too.

A card in To do, after Bolt was switched on:

![A card in To do saying this Kobble is older than the project's](issue-1312-todo.png)

A card after pressing Merge:

![A card in Review waiting to merge, saying this Kobble is older](issue-1312-merge.png)

The same card five minutes later, once the project was no longer ahead. Nothing was pressed:

![The same card, now Done](issue-1312-merged.png)

## Checked

- [x] A card in To do waits before Bolt takes it, and says so once

  Seen in the demo with card #48.
- [x] Merging one card waits the same way

  Seen with card #922. Merge was pressed twice in a row and one merge was asked.
- [x] The waiting card carries on by itself

  #922 merged and went to Done at its next look. To stand in for updating Kobble, I pointed the demo back to a main without the newer version. I did not press the update in the sidebar.
- [~] The project moves ahead while the checks run: the card waits and Bolt gets no findings

  Its test passes. Not seen in the running app.
- [~] Several cards merged together wait too

  Their tests pass. Not seen in the running app.
- [~] With the same, an older or no recorded version, docs faults are reported as before

  Their tests pass. In the app I only saw merges go through with no version recorded.
- [x] Kobble's log says why

  Seen: "Card waits: Kobble is older than the project's … this Kobble (0.16.16) is older than the project's (0.16.17)".

## Not covered

- Planning, sorting and prototypes on an old Kobble, as planned.
- Why that Kobble had not updated in the first place is still unknown.
- A Kobble already running without this fix cannot warn.
- I did not run the old version to see the original fault. The builder reports reproducing it before the fix.

## What stood in

The demo project, its made-up board and a local git stood in for GitHub. The demo's main was given the version 0.16.17 by hand. Bolt is switched off again.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
