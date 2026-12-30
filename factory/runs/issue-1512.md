# Bolt is told what a failure report left out, and can read all of it, also after a group merge

When checks fail with more output than fits, the report used to mark the cut with a bare `…`. It now says, for example:

`… 1920 more lines left out; the full output is in factory/scratch/check-output/till.txt`

The file holds the failed check's whole output, in the card's own copy, and is never committed.

- [x] Seen in the running product before the fix
  Bolt was given 40 failures and the last 30 lines, and nothing said that others were missing.
- [x] One card: Bolt is told what was cut and can read all of it
  The real Claude opened the file, found the one different failure ("an order over 100 ships free"), fixed it, and the card merged.
- [x] Cards merged together: the file is there when Bolt starts
  This failed when it was tried: the file was written before the card's copy existed, and Kobble moved it to `kept/` with "had lost its link to git". It is now written when Bolt starts to mend the card. I merged three demo cards with the failing one in the middle: the file was there with all the output, and there was no `kept/` folder. A stand-in recorded this, so no AI was used. A test covers the same case and failed before the fix.
- [x] Tests
  The near checks pass, with the merge and report tests.

**Found beside this card (not caused by it)**
In a group merge, a healthy card can be blamed for another card's failing test file. That is card #1534.

**Different from Doodle's plan**
The file is in the copy's ignored scratch folder, not its git folder, because Bolt may not read outside its copy.

**What I'm unsure about**
- The full output of a card waiting to be mended is now kept with the merge line's saved jobs, so a very long test run makes that file large until the card is mended.
- On a draft pull request, the named file is only on the computer that built the card.
- The "Main fails …" card and the built-product check only say how many lines were left out.

**Also changed:** the part of the checks page about several cards' checks has [its own page](docs/features/factory/checks/checks-side-by-side.md). A company has nothing to do.

**In the demo:** this round I made cards #921 to #923 and removed the temporary demo code. The builder stayed off.
