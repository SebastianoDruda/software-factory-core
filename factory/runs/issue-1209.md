## A speed gain is now measured one way, by one command

**What was there before.** I looked first, as you asked. The product had no timing command, and neither the Build page nor the Try it page said what to time, what to compare with, or how often. I did not see the 40% against 25% happen: the two sessions of that card are not in this copy.

**What is different**
- New: `npx software-factory time --promise 40 -- <command>`. It runs the version before the card and the card's version in turns, three times each, one timing at a time on the computer.
- The result is kept in the card's copy. Mimic reads it and takes it over while the product's code is unchanged.
- The answer is **Works** when all three turns reach the promise, **Failed** when none does, and **Partly tried** when they spread. Partly tried alone asks nobody.
- Companies have nothing to change by hand.

**Changed from the plan**
- The version before is not the only one set up apart. Both versions get a fresh clone, so neither starts with warmer caches.
- A card that says only "faster", with no figure, needs at least 5% in every turn. Without that floor, chance differences of 1% to 4% would count as faster.
- A figure said as "about 40%" is passed to the command as 35.
- A long timing stops after about 9 minutes and says to run the same command again, which goes on where it stopped.

**What I saw**

- [x] It times both versions on a real project

  Tried on this repository with one test file, asking for 30% less time, which this card does not give: 5.72 s before, 5.49 s with the card, "clearly falls short". `npx software-factory time` then showed the same figures and said they still hold.

- [x] Only one timing runs at a time, and a stopped one does not block the next

  Seen in tests: the second timing starts after the first ends, and a killed one frees its turn at once.

- [x] The kept figures count for unchanged code, not after the code changes

  Seen in tests. Changes to the docs or to Kobble's own files do not count as a change.

- [x] The Build and Try it pages tell the agents to use it

  Both pages have the new lines. Whether agents follow them is the next line.

- [ ] A real speed card goes through build and check without asking a person

  Not tried. The demo project has no packages of its own, so I could not count on its agents reaching the new command. To try it: after the release, send one card that promises a speed gain and see that the check reads the build's figures.

**What I'm unsure about**
- That method and computer load explain 40% against 25% is still a guess. I did not time anything beside other timings to test it.
- One run longer than about 9 minutes cannot be timed.
- A gain you only see by clicking through a page is not covered, unless a command or test runs those steps.
- The turn is taken on a fixed local port (47611). If another program uses it, the command says so and stops.
