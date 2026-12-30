# Bolt now learns what a failure report left out, and where to read all of it

When checks fail with more output than fits, the report used to mark the cut with a bare `…`. It now says, for example:

`… 1258 more lines left out; the full output is in factory/scratch/check-output/till.txt`

That file holds the failed check's whole output, in the card's own copy. It is replaced at each round and never committed. A short failure's report is unchanged.

- [x] Seen in the running product before the fix
  A demo card whose tests had 60 failures, merged in the demo. Bolt was given failures 1–40, a `…` and the last 30 lines. Failures 41–59, including the different one ("an order over 100 ships free"), were missing, and nothing said so. A stand-in recorded what Bolt was told, so this used no AI.
- [x] With the fix, the real Claude as Bolt is told what was left out and reads the file
  Its first command read `factory/scratch/check-output/till.txt`, was not refused, and saw "ships free". It then asked whether to build free shipping or remove that test, which is right for this made-up card.
- [x] A red group of cards: the file is in the copy where Bolt repairs the card
  Tested with a pretend agent, not tried in the demo.
- [x] Tests
  The new report tests, the merge-red and merge-group tests and the near checks pass.

**Different from Doodle's plan**
- The file is in the copy's ignored scratch folder, not its git folder. The git folder of a copy lies outside the copy, where Bolt is told not to read.
- Checks of a merge of several cards can run in another card's copy, so the file is also written into the copy Bolt repairs in.

**What I'm unsure about**
- A copy can be removed between a check and a later repair, and the file goes with it. Bolt is then told to run that check again. I did not try that case.
- On a draft pull request, the named file is only on the computer that built the card.
- The "Main fails …" card and the built-product check only say how many lines were left out; they name no file.

**Also changed:** the checks page in the docs was at its size limit, so the part about several cards' checks has [its own page](docs/features/factory/checks/checks-side-by-side.md). A company has nothing to do.

**In the demo:** I made the temporary cards #921, #922 and #927 and reverted the demo code that made them. The builder stayed off. Trying it took two short real Bolt turns.
