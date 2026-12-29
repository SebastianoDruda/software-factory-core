# A red card is found earlier, mended at once and holds up nobody

**What is different**
- The quick check also runs Kobble's small checks (dead code, both borders, records, docs, docs-follow) and the tests that read a text the card changed.
- A card that is red in the merge line goes to Bolt, who mends it beside the line. The other cards merge meanwhile.
- To find the card at fault in a group, or to see whether `main` fails too, only the failed checks and test files run.
- The card's history names what failed.

Other factories get this too: `commands.quick` in `product.json` is optional, and the setup guide now says to fill it.

**I tried it** on the built page, with the real Claude as Bolt, on made-up cards in the demo project (#921 to #924).

![A second red card waits while Bolt mends the first (in German)](issue-1293-waiting.png)

![The history of a mended card](issue-1293-history.png)

**One thing I found and fixed**

Stop on a red card that was still waiting for Bolt left nothing on the card. It read "Works, ready for your review", and nothing said its tests fail. Its history now says so:

![The history after Stop, in German](issue-1293-stopped.png)

**The plan's points**
- [x] A new unused file is found by the quick check, before Mimic
  I added one to Kobble's own code: the quick check went red on "dead code", then I removed it.
- [x] A changed sentence that a test looks for is found by the quick check
  I changed one in Doodle's page on remembering: the test that reads it went red, then I put it back.
- [x] Of two waiting cards the first is red: Bolt starts within a minute, the second merges meanwhile
  The good card was merged within seconds, and the red one was mended and merged about half a minute after Bolt began.
- [x] A card known red is never tested again with the same code
  Checked by its tests. One exception is yours to use: after **Stop**, pressing **Merge** again tests the same code once more.
- [x] A red group of two: the card at fault is found without another full run, the other merges after one
  Checked by its tests, not on screen.
- [x] A test that also fails on `main` still does not stop the card
  Checked by its tests, not on screen.
- [x] Nothing is merged without all tests passing on exactly that code
  Checked by its tests. On the demo, the mended card ran all tests again before it merged.
- [x] The quick check stays within about a minute more than now
  Measured on the changes of the last three merges into `main`, on this computer: 26 to 47 seconds before, and about 7 seconds more now.

**Where the plan was narrowed**
- "A test that names the end of a changed file's path" counts for texts only (`.md`, `.txt`, `.html`). For settings files it pulled in 46 test files that only write a `factory.json` of their own (the builder's count).

**What to know**
- A product whose `verify` is one command, with no `testFile` and no `quick`, cannot repeat only what failed. There the whole run counts.
- A test that fails only now and then, and that Bolt cannot fix in the code, sends the card to Review instead of being tried again.
- Mending takes one of Bolt's places in **Cards at once**.
- The card's history notes are in English in every language, as the factory's other notes are.
- The Italian words were not looked at on screen.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
