# A check that was stopped now says so

When lint, or any other check, is stopped from outside or cannot start, it still shows as failed, and its last line now says why:

> Lint did not finish: it was stopped from outside (SIGKILL), possibly because memory ran out. It says nothing about the code.

A card's own checks say "The check did not finish: …". Real findings look as before.

I stopped the real linter while it worked, and also ran a card on the demo board whose check was stopped. It does what the card asks.

- [x] The quick check, with the real linter stopped, ends with the sentence

  Tried with the signals SIGKILL and SIGTERM, through the code a card's checks run. With its own memory set very low it said "it crashed (SIGABRT)".

- [x] On a card on the demo board, Bolt is told why the check failed

  I added a temporary case to the demo (taken out again): a card in Review whose test stops its own test runner. I pressed Merge. Bolt, the real AI, was given only this as the failure:

  > The check did not finish: it was stopped from outside (SIGKILL), possibly because memory ran out. It says nothing about the code.

  It found the real cause, mended it, and the card merged (card #921 in the demo).

- [~] The person reading the card sees the sentence too

  The card's history said only "Red in the merge line", then "Mended". It does not print a check's output there, for any failed check. From the code, the output is shown when Bolt gives up; I did not make that happen.

- [x] `npm run lint` and `software-factory verify --near` say it

  Run with this copy's code.

- [x] `npm run verify:all` says it for a stopped part

  Tried with a temporary copy of the script that ran only the lint part.

- [x] A linter that cannot be found says it could not be started

- [x] Findings get no extra line

  A real lint fault in a file showed as before. The one-hour time limit I did not wait for; its test was updated to expect one reason only.

**What turned out differently from the plan**

- A program that breaks by itself, as Node does when it reaches its own memory limit, says "it crashed (SIGABRT)", not that it was stopped from outside.
- "Ended with an unusual code" is said only by Kobble's own `npm run lint`. In general checks it would be wrong: the type check ends with such a code when it has real findings.
- The text in the docs has a page of its own, "A check that did not finish".
- `verify`'s two command runners moved into their own file, as the old one became too long.

**Good to know**

- **Until the next release:** only Kobble's own `npm run lint` and `npm run verify:all` say it once this is merged. A card's checks, and `software-factory verify` run through `npx`, say it once a release has this change. I saw the released version still fail without a word. No company has to do anything.
- After a stopped lint, `verify --near` still ends with "No test ran: fix these first", although there is nothing to fix in the code.
- **A check on this card then showed it for real:** its lint was stopped (SIGKILL) and the sentence said so. The computer's log shows Linux ending programs under Kobble's memory limit that morning, so it was very likely memory. Run again, lint passed; no code changed. The memory shortage itself has its own card, #1535.
- **The check before the merge was red once more:** lint was stopped (SIGKILL), and a test failed while copying a made-up project. Run again on the same code, all tests and lint passed; no code changed. The test failure has its own card, #1563; its cause is not known.
- **Still not proven:** what stopped lint in the two reports.

This card is a bug.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
