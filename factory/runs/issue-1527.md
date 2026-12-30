# A check that was stopped now says so

When lint, or any other check, is stopped from outside or cannot start, it still shows as failed, and its last line now says why:

> Lint did not finish: it was stopped from outside (SIGKILL), possibly because memory ran out. It says nothing about the code.

A card's own checks say "The check did not finish: …". Real findings look as before.

**Seen before the fix:** I stopped the real linter while it worked. The quick check, `npm run lint` and `software-factory verify --near` all failed with no reason.

- [x] The quick check, with the real linter stopped, ends with the sentence (its own code, run on this copy, not through a card on the board)
- [x] `npm run lint` and `software-factory verify --near` say it too
- [x] `npm run verify:all` says it for a stopped part
      Tried with a temporary copy of the script that ran only the lint part.
- [x] A linter that cannot be found says it could not be started (stand-in linter, in a test)
- [x] Findings and the one-hour time limit add no second reason
- [ ] The line on a card on the board
      It needed a change pushed into the demo project, and pushing is refused here.

**What turned out differently from the plan**

- A program that breaks by itself, as Node does when it reaches its own memory limit, says "it crashed (SIGABRT)", not that it was stopped from outside.
- "Ended with an unusual code" is said only by Kobble's own `npm run lint`. In general checks it would be wrong: the type check ends with such a code when it has real findings.
- The text in the docs has a page of its own, "A check that did not finish".
- `verify`'s two command runners moved into their own file, as the old one became too long.

**Still not known:** what stopped lint in the two reports. This computer's system log shows programs ended for memory in Kobble's service, but I did not tie one to those reports.

The whole lint says it once this is merged. A card's quick check says it once the factory runs on a release with this change. No company has to do anything.
