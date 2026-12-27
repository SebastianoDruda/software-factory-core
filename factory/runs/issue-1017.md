# An unreliable end-to-end test is now run again alone

A test in a file such as `order.e2e-spec.ts` that fails once is now run again by itself. If it passes, the card goes on and the test gets its own Backlog card.

**Before**, such a test was never run again, and the card went to Fix the checks:

![Before: the check of card #921 is followed by Fix the checks, with no second run](issue-1017-before.png)

**Now** the card merges and the Backlog card appears:

![After: the Backlog card for the unreliable end-to-end test](issue-1017-after.png)

**The other half:** a check with a type error beside the same unreliable test is not let through. It stays red and goes to be fixed:

![The card with a type error beside the unreliable test is being fixed, not merged](issue-1017-red.png)

**What I tried**

- [x] In the running demo, pressing Merge on a card whose end-to-end test fails only the first time: it reached Done, and a card "Unreliable test: …" was made.

  I used a temporary demo case, since removed. The AI was made up.

- [x] The same with a type error beside it, pressing Merge twice: not merged.
- [x] Real Jest, the usual runner of NestJS. I found a fault and fixed it.

  When a test wrote to the console, Jest's `● Console` heading was counted as a failed test, so the check stayed red. End-to-end tests often log.

- [x] Real Vitest, Playwright and Node output is read correctly in the ordinary cases.
- [x] A second failure that is not recognised, a lint error or a test file that did not load keeps the check red (by its tests).

**Good to know**

The change is careful: when the counts don't match, the check stays red. A few cases that were run again before now stay red:

- a failing subtest in Node's own runner (`t.test`),
- a failed `before` hook in Node's own runner,
- two Vitest tests in one file with exactly the same name.

I added these to the page about unreliable tests. A failure of some other tool, run side by side in one command without a prefix, still cannot be seen; the page says to use named parts for that.

**What a team has to do:** nothing.
