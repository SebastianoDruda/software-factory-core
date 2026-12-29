## A speed gain is now measured one way, by one command

**The problem.** Build reported about 40% less time and the feature check about 25%, and a person had to sort it out. I could not see that happen, because those two sessions are not here. What is certain: there was no timing command, and neither guide said how to measure.

**What is different**
- New: `npx software-factory time --promise 40 -- <command>`. It runs the version before the card and the card's version in turns, three times each, with one timing at a time on the computer.
- Build and the feature check both use it. The check takes over Build's figures while the product's code is unchanged.
- The answer is **Works** when all three turns reach the promise, **Failed** when none does, and **Partly tried** when they differ. Partly tried alone asks nobody.
- Companies have nothing to change by hand.

**Found while trying it, and fixed**
- Two timings at once **crashed the second one**: it said its port was "taken by another program". The first was too busy deleting its copies to answer. The second now waits and then runs.
- On this repository, every timing spent **4.5 minutes** installing packages of starter folders that were never installed here. Setting up now takes about 22 seconds.
- A tiny slowdown showed as "-0%". It now says "0%".

**What I saw**

- [x] It times the version before the card against the card's version

  Checked that "before" runs main's code and "card" runs this card's, each with its own packages.

  On one test file, asking for 30% less time (this card promises no speed gain):

  ```
  before the card: 6.08 s  (runs: 6.08 s, 5.72 s, 7.76 s)
  with the card:   6.07 s  (runs: 6.07 s, 5.99 s, 14.23 s)
  Promised: 30% less time. This clearly falls short.
  ```

  Build measured the same file and got the same answer. One run took 14 s instead of 6, so single timings on this computer can be far off.

- [x] Only one timing runs at a time, and a stopped one does not block the next

  Started two at once: the second said it was waiting, then ran. Stopped one half way: the next started at once, and the stopped one later went on from its first run.

- [x] The kept figures count only for unchanged code

  After a code commit it said "The product's code changed since". Uncommitted code is refused.

- [x] Mistakes get a clear message

  Tried "40%" instead of 40, a misspelt option and a command that does not exist.

- [ ] A real speed card goes through build and check without asking a person

  Not tried: no agent has followed the new lines yet. After the release, send one card that promises a speed gain, and see that the check reads Build's figures.

**Good to know**
- In this repository, `npx software-factory time` works only after the next release: until then `npx` runs the released version, which answers "There is no command or folder “time”".
- That computer load explains 40% against 25% is still a guess, though the 14 s run shows load can do a lot.
- One single run longer than about 9 minutes cannot be timed. A gain you only see by clicking through a page is not covered, unless a command or test runs those steps.
- A timing stopped half way leaves its two copies in `factory/scratch/time/` until the next timing in that card.

The near checks pass with the fixes (86 tests).
