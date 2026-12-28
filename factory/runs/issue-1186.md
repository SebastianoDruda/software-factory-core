# A card now says when Claude can't be reached

**What was wrong.** It was not your computer's network. In a card copy with the real AI on, the demo card's session was told the card's own folder. That folder has no real-AI switch, so the demo's `claude` wrapper sent Claude to a dead address. The board card also stayed on an old line while this happened.

**What is different now**

- From Claude's first try that gets no answer, the card says "Claude could not be reached: trying again" (English, German, Italian).
- The line under Bolt on the board card now follows what Bolt does as it happens.
- A card built by a copy's own Kobble keeps the real AI that the copy switched on.

Two fixes are not part of the card. Each made a check fail on this computer:

- A demo project behind a linked folder is recognised as a demo again (11 tests failed).
- The built page's check works with your Chrome 159 again. The page was fine, but the check could not see into a drawn card. It now switches off one Chrome setting in its own browser.

![The demo card on the built page while Claude is out of reach](issue-1186-built-page.png)

**Tried**

- [x] Reproduced first: the demo card got "Connection refused" for minutes while the card showed nothing about it.
- [x] With Claude out of reach, the demo card showed the new line, also on the page built as in a release.
- [x] The same chain of programs as in the demo: with the old guard Claude gave no answer in 45 s, with the new one it answered "hello".
- [x] The built page's check passes.
- [x] All test files, run in batches before main was last brought in. The only failures were the 11 above, and their two files pass after the fix.
- [ ] A demo card answered by the real AI inside a running copy. The copy's products load the guard of your installed Kobble, so this works only once a release with this change is installed.
- [ ] All checks in one run with coverage. The last one stopped after an hour during the tests, with no failure named. The computer was very busy, so it can happen again.

**In the demo project** I made small cards and moved them to Backlog afterwards, with #48 and #49, and switched Bolt on and off again. The board and GitHub were made up. No real GitHub was used.

**Unsure**

- The first demo card once waited with "the agent's command cannot be run". It did not happen again and I don't know why (card #1224).
- Other tools that click inside a drawn card with your Chrome may hit the same hidden frame as the check did.
