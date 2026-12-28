# A card now says when Claude can't be reached

**What was wrong.** It was not your computer's network. In a card copy with the real AI on, the demo card's session was told the card's own folder. That folder has no real-AI switch, so the demo's `claude` wrapper sent Claude to a dead address. The board card also stayed on an old line while this happened.

**What is different now**

- From Claude's first try that gets no answer, the card says "Claude could not be reached: trying again" (English, German, Italian).
- The line under Bolt on the board card now follows what Bolt does as it happens.
- A card built by a copy's own Kobble keeps the real AI that the copy switched on.
- A demo project behind a linked folder (macOS's temporary folder is one) is recognised as a demo again. This made 11 tests fail here; it is not part of the card.

![The demo card while Claude is out of reach](issue-1186-out-of-reach.png)

**Tried**

- [x] Reproduced first: the demo card got "Connection refused" for minutes while the card showed nothing about it.
- [x] With the real AI off (Claude really out of reach), the demo card showed the new line.
- [x] The same chain of programs as in the demo: with the old guard Claude gave no answer in 45 s, with the new one it answered "hello". This used a little of your Claude usage, as did the demo card's tries.
- [x] All test files, run in batches. The only failures were the 11 above, and their two files pass after the fix.
- [ ] A demo card answered by the real AI inside a running copy. The copy's products load the guard of your installed Kobble, so this works only once a release with this change is installed.
- [ ] Looked at on the page built as in a release. I looked at the page running from the sources.
- [ ] All checks in one run with coverage. The last one stopped after an hour during the tests. The batches took about 40 minutes without coverage, with a load of 30 to 70 on 10 cores, so I think the computer was just too busy. It can happen again while many cards are built at once.

**In the demo project** I made two small cards (#921, #922, both moved to Backlog), moved #48 and #49 to Backlog, and switched Bolt on and off again. The board and GitHub were made up.

**Unsure:** the first demo card once waited with "the agent's command cannot be run". It did not happen again and I don't know why. It is card #1224.
