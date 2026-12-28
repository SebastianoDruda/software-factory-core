## A run now shows how long each step took and what it waited for

**History** (under **How it builds**) now shows, for every step:

- how long it took, or how long it has been running;
- what it was at, when that took more than 10 seconds: Bolt's or Mimic's session, a command, the commit and push with the git hooks, waiting for GitHub or for its turn to merge, starting the copy's products;
- **Nothing recorded for …** when a minute or more has no explanation, also between steps or after the last one.

A card's **Activity** tab has a new link, **Step times**, that opens its runs.

**Before** (a real run in the demo): no times at all.

![History before: steps without times](issue-1119-history-before.png)

**After**: the same demo build, cut off by restarting Kobble, then tried again and paused.

![History: a paused run and a cut-off one](issue-1119-history-cut-off.png)

With several kinds of wait. This run was made up for the picture and removed again:

![A long run, step by step](issue-1119-history-full.png)

![The same on a phone](issue-1119-history-phone.png)

![The new link on the card](issue-1119-card-link.png)

### Found while trying, and fixed

- [x] An open History never read the run again, but kept counting. A healthy build showed **Sync with main … Nothing recorded for 2 min** although that step had ended after 3 seconds. History now reads the runs again every 5 seconds, and I saw it follow a run without a reload.

### Still missing

- [ ] Waiting to reach Claude is shown as waiting

  While Claude cannot be reached, the session waits and tries again. The card's Live view says so, but History counts it as **Bolt at work**. I filed #1211 for it.

- [ ] The long gaps from the reports (16 to 66 minutes around the pull request) are explained

  They did not happen here, and this change does not fix them. The next time, History shows more of where the time went.

### Tried

- [x] A real build in the demo project, with a made-up AI standing in: products starting, Bolt's session, times counting up.
- [x] Restarting Kobble during the build: **Cut off**, when and why, and the next attempt has its own times.
- [x] Pausing the card: the step stops counting and says **Paused by owner**.
- [x] **Step times** on the card opens its runs.
- [x] German and Italian on a phone-sized screen.
- [ ] A full run through tests, pull request and merge in the running product

  The demo build did not get past Build. Automated tests cover how those parts are recorded and added up.

### Good to know

- Lint, types and format passed after my fix, and so did the history tests. The full test run did not finish within my 10 minutes; the factory runs it before pushing.
- Dates in History now follow the language Kobble is set to, not the browser's.
- Runs from before this change have no parts, so their long steps say "Nothing recorded".
- The commit inside Bolt's or Mimic's session counts as their session.
- In the demo project I added card #921 ("Add a thank-you line to the README"), now paused, and moved #48 and #49 to Backlog. Bolt is switched off there.
- This copy lacks `packages/dashboard/.env` and `packages/server/.env`. Please add example settings files to the products.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%2Fflow%3Fshow%3Dhistory%22%2C%22setUp%22%3A%22%22%7D -->
