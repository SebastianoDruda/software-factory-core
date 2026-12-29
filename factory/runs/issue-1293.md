# A red card is found earlier, mended at once and holds up nobody

**What is different**
- The quick check also runs Kobble's small checks (dead code, both borders, records, docs, docs-follow) and the tests that read a text the card changed.
- A card that is red in the merge line goes straight to Bolt, who mends it beside the line. The other cards merge meanwhile.
- To find the card at fault in a group, or to see whether `main` fails too, only the failed checks and test files run.
- The card's history names what failed.

It helps Kobble's own factory after the next release. Other factories get it too: `commands.quick` in `product.json` is optional, and the setup guide now says to fill it.

![The red card says "Fixing the tests" while the good card behind it merges](issue-1293-mending.png)

![The history of a mended card](issue-1293-history.png)

**The plan's points**
- [x] A new unused file is found by the quick check, before Mimic
  Tested with a small check in a test project. Kobble's own list names the dead-code check.
- [x] A changed sentence that a test looks for is found by the quick check
  Tested.
- [x] Of two waiting cards the first is red: Bolt starts within a minute, the second merges meanwhile
  Tried on the demo board with the real Claude: Bolt started after 12 seconds, and the good card merged while he mended.
- [x] A card known red is never tested again with the same code
  Tested.
- [x] A red group of two: the card at fault is found without another full run, the other merges after one
  Tested.
- [x] A test that also fails on `main` still does not stop the card
  Tested: only that test file runs on `main`.
- [x] Nothing is merged without all tests passing on exactly that code
  Tested.
- [x] The quick check stays within about a minute more than now
  The six small checks take about 6 seconds one after another. The tests that read a changed text added up to 9 test files on the last twelve merges. I measured these additions, not one whole quick check before and after.

**Where I narrowed the plan**
- "A test that names the end of a changed file's path" counts for texts only (`.md`, `.txt`, `.html`). For settings files it pulled in 46 test files that only write a `factory.json` of their own.

**What to know**
- A product whose `verify` is one command, with no `testFile` and no `quick`, cannot repeat only what failed. There the whole run counts, and a red group is halved as before.
- A test that fails only now and then, and that Bolt cannot fix in the code, now sends the card to Review instead of being tried again.
- Mending takes one of Bolt's places in **Cards at once**.
- "Red: waiting for Bolt to fix the tests" (no free place) is tested, but I did not see it on screen. The Italian and German words were not looked at on screen either.
- The setup guide was too long to grow, so its part about the factory's look is now a page of its own, read together with it.
