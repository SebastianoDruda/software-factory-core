# Bolt is told what a failure report left out, and can read all of it, also after a group merge

When checks fail with more output than fits, the report used to mark the cut with a bare `…`. It now says, for example:

`… 1920 more lines left out; the full output is in factory/scratch/check-output/till-tests-that-failed.txt`

The file holds the failed check's whole output, in the card's own copy, and is never committed. Before the fix, Build saw in the running product that Bolt got only part of the failures, with nothing saying so.

- [x] Cards merged together: the file is there when Bolt starts
  This failed last time: Kobble moved the file away with the folder it was in. Tried again in the demo with three cards, the failing one in the middle, and the real Claude as Bolt. It was told 1920 lines were left out, read the file, fixed the card, and the card merged. No `kept/` folder and no "lost its link to git".
- [x] One card: Bolt is told what was cut and can read all of it
  Seen in the running product last round: the real Claude opened the file and found the one different failure ("an order over 100 ships free"). The group fix changed when the file is written; I did not repeat this run.
- [x] Tests
  The merge-red tests (6) and the report tests (7) pass.

**Found beside this card (not caused by it)**
In a group merge, a healthy card can be blamed for another card's failing test file. It happened again in this run (card #923 in the demo). That is card #1534.

**Different from Doodle's plan**
The file is in the copy's ignored scratch folder, not its git folder, because Bolt may not read outside its copy.

**Good to know**
- While a card waits to be mended, its full output is kept in the merge line's saved jobs, so a very long test run makes that file large for that time.
- On a draft pull request, the named file is only on the computer that built the card.
- The "Main fails …" card and the built-product check only say how many lines were left out.

**Also changed:** the part of the checks page about several cards' checks has [its own page](docs/features/factory/checks/checks-side-by-side.md). A company has nothing to do.

**In the demo:** I made cards #921 to #923 and removed the temporary demo code. The builder stayed off.
