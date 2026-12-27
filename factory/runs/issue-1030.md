# A card waiting to be merged no longer looks built twice

**The card was not merged twice.** If `main` moves while a card is being built, the build hands the card to the merge queue. The queue brings `main` in, runs the checks and merges. That fits what was reported: a second run of about 4 minutes, seconds later. The build's **Merge** step read just "Passed", so the card looked finished when it was not merged yet.

Now History says both things: why the build did not merge, and that the second run is a **Merge job**, not another attempt.

![History: the upper run is headed Merge job; the build below says under merge why it is not merged yet](issue-1030-history.png)

- [x] The build's Merge step says "Not merged yet" and why
      To see it yourself: Factory, **How it builds**, **History**, after a card was handed to the merge queue.
      The records in the picture come from the real builder and merge queue, run in a test with a made-up board and AI while `main` moved. I copied them into the demo project, under its card #904, and read them in the built page.
- [x] The merge job is headed "Merge job"
      I added this. Both rows read "Attempt 1", with nothing to tell them apart. In German it says "Zusammenführen", in Italian "Unione". I saw the English one only. Its tests, type check and lint pass.
- [x] A card that is already merged is not merged again
      Checked by reading the code: a merge job first looks for an open pull request. If it is already merged, it only moves the card on. So the suggested extra check was not added.
- [ ] Looking back no longer reports this as work done twice
      The summary it reads now names a merge job, and a test checks that. I did not run looking back with the real AI.

Nothing changes in how a card is merged, and a company has nothing to do.

## Also in this card

A test file that finds no free test port now waits instead of failing. This was the cause of red test runs while several cards were testing at once. Card #1017 made the same fix on `main`, and its version is the one kept, with one test added here.

## What is left uncertain

The report came from another computer, whose records I could not see. The cause is inferred from the steps it names. A run made here has the same shape: sync, checks, merge.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%2Fflow%22%2C%22setUp%22%3A%22%22%7D -->
