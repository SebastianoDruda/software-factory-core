# A built-page check that fails because of the computer no longer sends the card back

When the check fails, the card is now blamed only for what is its own:

1. The check runs again.
2. If it still fails, it runs once on main as the card started from, in a separate copy.
3. What fails there the same way is not the card's. The card carries on, and one card **Main fails the built &lt;product&gt;** tells you, in Backlog.
4. What fails only with the card goes back to Build, without the rest.

Companies have nothing to do.

**Before**, in the demo on the old code: a card that only added a text file went back to Build, and then asked the owner.

![Card #927 asks the owner to clear a fault that is not its own](issue-1277-before.png)

**After**, with the same fault still there: #928 carried on, was tried, and waits in Review.

![Card #928 in Review with Works](issue-1277-after.png)

## What I tried

- [x] The fault happens in the running product (old code)
      A made-up check of the demo's Till that fails while a file exists. #927 went back to Build 2 seconds after the check began.
- [x] The same fault no longer blames the card (new code, running demo)
      #928 carried on, and #929 "Main fails the built Till" was filed with what failed and "main, or this computer".
- [x] The real check of Kobble's page, with a real outside fault
      It could not make its temporary folder. It ran twice, then on a clean copy of main, and the card carried on with one card filed (the card list was pretended here).
- [x] The real check names the same problems twice
      With the Settings page broken on purpose, both runs gave the same lines.
- [x] The plan's six cases, as automatic tests with a pretend check
      Also: main cannot be checked, so the card goes back to Build.
- [x] Lint, types and the tests near the change (40 pass)

## Different from the plan

- The build's own warnings look like problem lines (`- Use build.rollupOptions…`), so only the check's own list is read, plus its error line.
- A kept failure that does not explain all of a card's problems is checked again instead of trusted.
- The run on main gets ports of its own, so it cannot reach the card's running products.
- Mimic is told what fails without the card, so they do not send it back for that.

## To know

- As planned: until the cause is fixed, a new break that looks exactly the same is not noticed by this check.
- A problem line that names something the build renames can differ between main and the card. The card is then blamed, as before.
- The first run on main installs that copy's packages, so it takes longer. I did not time it.
- In the demo project (yours to ignore) I made cards #921, #922, #927, #928 and #929, merged #921, and switched the builder off again. The real AI answered for them.
