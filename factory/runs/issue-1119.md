## A run now shows how long each step took and what it waited for

**History** (under **How it builds**) now shows, for every step:

- how long it took, or how long it has been running;
- what it was at, when that took more than 10 seconds: Bolt's or Mimic's session, a command (tests, install), the commit and push with the git hooks, waiting for GitHub, waiting for its turn to merge, starting the copy's products;
- **Nothing recorded for …** when a minute or more has no explanation, also between steps or after the last one.

A card's **Activity** tab has a new link, **Step times**, that opens its runs. The times themselves are in History, not on the card.

**Before** (from a real run in the demo): no times at all.

![History before: steps without times](issue-1119-history-before.png)

**After**, a build that is running, and one that was cut off when Kobble was restarted in the middle of it. A cut-off step stops counting.

![History: a running build and a cut-off one](issue-1119-history-cut-off.png)

With several kinds of wait. This run is made up, added to the demo's record only for the picture and taken out again:

![A long run, step by step](issue-1119-history-full.png)

![The same on a phone](issue-1119-history-phone.png)

![The new link on the card](issue-1119-card-link.png)

### What I saw when I looked for it

- [x] Before this change, the running product showed no step times and no reason for a wait.
- [x] In the demo, one Build step took 20 minutes and ended with "Claude could not be reached". History showed none of that time.
- [ ] The long gaps from the reports (16 to 66 minutes around the pull request) did not happen here. This change does not fix them. The next time one happens, History shows where the time went.

### Tried

- [x] A real build in the demo project, with the made-up AI standing in. History shows the products starting and Bolt's session while it runs.
- [x] Restarting Kobble during that build: the run says **Cut off**, when and why, and the next attempt starts its own times. This works together with the newly merged log (#1160).
- [x] German and Italian on a phone-sized screen.
- [x] The new link on the card opens its runs.
- [ ] A full run through tests, pull request and merge in the running product. Automated tests cover how those parts are recorded and added up.

### Good to know

- Dates in History now follow the language Kobble is set to. Before, they followed the browser's.
- Runs from before this change have no parts, so their long steps say "Nothing recorded".
- The commit inside Bolt's or Mimic's session counts as their session.
- Waiting for another Kobble on the same computer happens before a run starts, so it is not shown.
- In the demo project I added card #921 ("Add a closing line to the README") and moved #48 and #49 to Backlog. Bolt is switched off again there.
