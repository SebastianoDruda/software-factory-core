# A built-page check that fails because of the computer no longer sends the card back

When the check fails, the card is now blamed only for what is its own:

1. The check runs again.
2. If it still fails, it runs once on main as the card started from, in a separate copy.
3. What fails there the same way is not the card's. The card carries on, and one card **Main fails the built &lt;product&gt;** appears in your Backlog.
4. What fails only with the card goes back to Build, without the rest.

Companies have nothing to do. This card is a bug.

## What I tried

- [x] An outside fault no longer blames the card
      I ran the real check of Kobble's page with its browser made unusable. It failed twice, then failed the same way on a real copy of main. The card carried on and one card was written for you (the card list was pretended).
- [x] Two different build breaks are no longer "the same" (found and fixed here)
      With the real check, a missing import and a syntax error both read as `error during build:`. So a card that broke the build would have been let through whenever main's build also failed. Both now read with their real cause, and a test covers it.
- [x] Build warnings are not read as problems (fixed here)
      When the check crashed, a line of a build warning was listed as something that failed.
- [x] The plan's six cases, as automatic tests with a pretend check
      Lint, format, types and the tests near the change pass (41 tests).
- [~] The whole journey on the board, with real cards
      Seen by whoever built it, in the demo and before my two fixes: on the old code a card that only added a text file went back to Build, and on the new code it carried on to Review with one card filed. I did not repeat it, to save your AI usage.

## Different from the plan

- Only the check's own problem list and its error line are compared, not the build's warnings.
- A kept failure that does not explain all of a card's problems is checked again.
- The run on main gets ports of its own, so it cannot reach the card's running products.
- Mimic is told what fails without the card, so it does not send the card back for that.

## To know

- As planned: until the cause is fixed, a new break that looks exactly the same is not noticed by this check.
- That includes vague messages. If a card makes the server hang, and main's server also does not answer on a slow computer, both read "The server did not answer."
- A problem line that names something the build renames can differ between main and the card. The card is then blamed, as before.
- The first run on main installs that copy's packages, so it takes longer.
- The card written for you quotes the end of the check's output, which can include build warnings above the real error.
