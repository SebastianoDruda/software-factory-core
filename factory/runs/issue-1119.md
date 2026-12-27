## A run now shows how long each step took and what it waited for

**History** (under **How it builds**) now shows, for every step:

- how long it took, or how long it has been running;
- what it was at, when that took more than 10 seconds: Bolt's or Mimic's session, a command (tests, install), the commit and push with the git hooks, waiting for GitHub, waiting for its turn to merge, starting the copy's products;
- **Nothing recorded for …** when a minute or more has no explanation, also between steps or after the last one.

A card's **Activity** tab has a new link, **Step times**, that opens its runs.

**Before** (from a real run in the demo): no times at all.

![History before: steps without times](issue-1119-history-before.png)

**After**, a build that is running, and one that stopped before:

![History after: times and what the step is at](issue-1119-history-after.png)

With several kinds of wait. This run is made up, added to the demo's record only for the picture and taken out again:

![A long run, step by step](issue-1119-history-full.png)

![The same on a phone](issue-1119-history-phone.png)

![The new link on the card](issue-1119-card-link.png)

### What I saw when I looked for it

- [x] The running product showed no step times and no reason for a wait.
- [x] In the demo, one Build step took 20 minutes and ended with "Claude could not be reached". History showed none of that time.
- [ ] The long gaps from the reports (16 to 66 minutes around the pull request) did not happen here. This change does not fix them; the next time one happens, History shows where the time went.

### Tried

- [x] A real build in the demo project, with the made-up AI standing in. It shows Bolt's session while it runs.
- [x] The new link on the card opens its runs.
- [ ] A full run through tests, pull request and merge in the running product. Automated tests cover how the parts are recorded and added up.
- [ ] Italian and German on screen. The words are there, not looked at.

### Good to know

- Runs from before this change have no parts, so their long steps say "Nothing recorded".
- The commit inside Bolt's or Mimic's session counts as their session.
- Waiting for another Kobble on the same computer happens before a run starts, so it is not shown.
- #1160 (the log) and #1163 (test speed) are not merged yet. #1160 also plans to close runs that were cut off; I left that to it. Until then a cut-off step shows no time, and the card's newest run, if cut off, keeps counting.
- In the demo project I added card #921 ("Add a closing line to the README") and moved #48 and #49 to Backlog. Bolt is switched off again there.
