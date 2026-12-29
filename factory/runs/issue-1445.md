# A card paused while Bolt fixes a red check now goes on at the check, not at Build

I tried it in the demo project, with the real Claude. The card's case works, and so do your own **Pause** and a question asked while fixing: **Build ran once in each.**

**Before the fix** (Build's own trial, the bug made to happen): after the pause the card was at Build again.

![Before the fix: after the pause, the card is at Build again](issue-1445-before.png)

**Now:** Claude's usage limit hit while Bolt was fixing card #922, and it waited at **Fix the quick check**:

![The card paused at Fix the quick check, with Carry on now](issue-1445-limit.png)

After **Carry on now**, the second attempt has no Build. It runs Quick check and goes on fixing:

![Attempt 2 runs Quick check and then Fix the quick check; only attempt 1 has Build](issue-1445-after.png)

**What is different**
- A card stopped while Bolt fixes a red check runs that check again. If it is still red, Bolt gets a fresh report, with three rounds anew.
- **More than the plan asked:** your own **Pause** and then **Resume** also ran Build again. It now goes on where it was paused.
- "Resolve conflicts" still leads to Build.

**Lines**
- [x] Usage limit while fixing: after the pause, Build does not run again

  Seen on card #922. The limit was pretended by the demo's stand-in, and the red check was a small failing test I put into the card's copy.

- [x] Still red after the pause: Bolt gets the fixing task again

  Seen on #922: Quick check failed, Bolt looked at it again and asked whether to remove my test.

- [x] Your Pause while fixing, then Resume, goes on at the check

  Seen on card #921, with the buttons on the page. Pausing and resuming with a double click left one note each.

- [x] A question asked while fixing: after your answer, the card goes on at the check

  Seen on #921: answered, then Quick check, fix, Mimic, Review, without Build.

- [x] A check that is green after the pause goes straight on to Mimic

  Seen in the card's test, which I ran (5 of 5 pass). Build also saw it in the running product.

- [~] The same for "Fix the checks" (all tests)

  Only its test: it leads to "All tests". I did not make all tests fail in the running product.

**Not changed, in case you want it to be**
- **Back to To do** on a paused card still starts at Build. The button says the card is built again from its branch, so I left it. I read this in the code and did not try it.
- A Pause pressed at "Sync with main", on a card that had already skipped Build once, would still run Build again (Build's note, not tried).

**Found beside this card**
After **Pause**, the card kept showing "Building" until I reloaded the page. It has its own card, #1488.

Cards #921 and #922 are left in the demo project, and #48 and #49 were moved to Backlog there. The builder is switched off again.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
