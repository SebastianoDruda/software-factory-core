# A restart no longer makes a finished Build run again

If Kobble stops or restarts while a card's feature check is running, the card now goes on with the checks. Build does not run again. The check itself runs once more, because its result never reached Kobble.

There were two causes, both fixed:

1. A restart marks the interrupted run as cut off, and Kobble only looked for runs still open.
2. When Bolt files a card for something it noticed, Kobble writes "Noticed while working on this" on the card being built. That counted as somebody asking for more.

I made this happen on real runs with real Claude, on small made-up README cards: a restart of the demo server, and stops of a second, throwaway Kobble of my own. I changed no code.

![The history of demo card #922: the second attempt goes on to the checks, with no Build step](issue-1367-history.png)

- [x] A restart during the feature check goes on with the check, and Build does not run

  Works: demo card #922. The restart cut the run off during the check. The next one went take, sync, quick check, feature check, pull request. To see it: Factory → How it builds → History.

- [x] The same after a normal stop and after Ctrl+C

  Works: both runs were marked cut off, and after the next start the card went on at the checks without Build.

- [x] The "Noticed while working on this" line no longer brings Build back

  Works: I filed a noticed card during the feature check, then stopped Kobble. With the line on the card, Build did not run.

- [x] A stop during Build runs Build again

  Works: the unfinished Build was run again, then the checks.

- [x] Somebody writes on the card after the stop: Build runs again. A short wait after the restart (such as no disk space) does not hide the cut-off run

  Seen in tests only: the restart tests, which now close the run as a real start does. All 9 pass.

- [ ] The two original sightings were this same fault

  Not tried: I did not have their run records. Why the tool servers stopped answering is also not shown. A restart or stop of Kobble would explain it, but that is a guess.

**Still counts as asking for more:** any other comment an agent writes on a card while building, because Kobble can't tell who wrote it.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
