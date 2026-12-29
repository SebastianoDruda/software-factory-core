# A Kobble behind the project now waits instead of failing cards

When the project's recorded version on main is newer than the running Kobble, every card waits with its work kept. The card says:

> Waiting: this Kobble (x) is older than the project's (y). Update Kobble on this computer: take the newest changes in the sidebar, or update and restart the Kobble you started. The card carries on by itself.

![The waiting card in the demo project](issue-1312-waiting.png)

## Seen before the fix

I reproduced it in the demo project. A small card moved `docs/guides` and recorded version 99.0.0. The unchanged Kobble reported the pages as misplaced, gave that to Bolt, and the card ended up waiting for a person.

![Bolt fixing the docs faults before the fix](issue-1312-before.png)

## Checked

- [x] A newer project: a card in To do waits before it is taken, says so once, and reaches Bolt with no docs faults
  Tests, and in the demo (card #925).
- [x] Merging one card waits the same way
  In the demo (card #921, pressed Merge).
- [x] The project moves ahead while the checks run: the card waits, and no finding reaches Bolt
  Test.
- [x] Merging several cards together waits, also when the project moves ahead during their tests
  Tests.
- [x] Same, older or no recorded version: docs faults are reported as before
  Tests.
- [~] After Kobble is updated, the card carries on by itself
  Tested by making the project's version equal to Kobble's again. I did not update a running Kobble.
- [x] Kobble's log says why (`card.kobble-older`), and a waiting merge does not hold back a restart
  Log seen in the demo, and both are tested.
- [~] The demo board has an eighth paused card for this wait
  Added, but my copy's board was already made, so I did not see that card.

## Different from the plan

- After the checks, Kobble fetches main before it compares, so it sees an upgrade merged a moment ago. Before that it reads main as last fetched.
- Merging several cards had no look beforehand, so it got one of its own.

## Not covered, or unsure

- Planning, sorting and prototypes on an old Kobble are not covered, as planned.
- I did not find out why that Kobble had not updated: I did not look at the owner's Kobble log.
- A Kobble already running without this fix cannot warn.

## Left in the demo project

Stand-ins: the demo's made-up board and local git stood in for GitHub. Claude was real.

- Cards #922 (stuck, the reproduction), #924 (merged, records 99.0.0), #925 and #921 (waiting); Bolt added #923.
- #48 and #49 were moved to Backlog. Bolt is switched off again.
- The demo project's `main` now records 99.0.0, so its cards keep waiting. A new demo starts clean.
