# Bolt is told what a failure report left out, but after a group merge the file can be gone

When checks fail with more output than fits, the report used to mark the cut with a bare `…`. It now says, for example:

`… 1920 more lines left out; the full output is in factory/scratch/check-output/till.txt`

For one card this works. **When cards are merged together**, the named file can be gone before Bolt gets there, so this goes back to Build.

- [x] Seen in the running product before the fix
  From Build: Bolt was given 40 failures and the last 30 lines, and nothing said that others were missing. A stand-in recorded it, so no AI was used.
- [x] One card: Bolt is told what was cut and can read all of it
  I merged a demo card with a long failing test run. The real Claude got "1920 more lines left out", opened the file in its third command, found the one different failure ("an order over 100 ships free"), fixed it, and the card merged.
- [!] Cards merged together: the file the report names is in the copy where Bolt repairs
  It was not. In the demo I pressed Merge on three cards quickly. Card #924 had no copy on this computer yet. The full output was written to where its copy would later be. When Kobble then made the copy, it found that folder, said **"card-924 had lost its link to git"**, and moved it to `kept/`, output and all.
  Bolt was still told the full output was in `factory/scratch/check-output/till-tests-that-failed.txt`. It ran the tests again and did not use the file.
  **To see it:** make a passing card, a failing one and another passing one (`npm run demo:case`), press Merge on all three, then look for `kept/` beside the demo's copies.
  **What should happen:** the file is written once the copy exists, is still there when Bolt starts, and there is no false "lost its link to git". In `merge-culprits.ts`, `copies.build(n).path` only names the folder; it does not make it.
- [x] Tests
  The new report tests pass, with the other tests that use the report (7 in all).

**Found beside this card (not caused by it)**
In the same group merge, a healthy card was blamed for another card's failing test file, which it does not have. That is now card #1534.

**Different from Doodle's plan**
The file is in the copy's ignored scratch folder, not its git folder, because Bolt may not read outside its copy. Bolt could read it there.

**Also changed:** the part of the checks page about several cards' checks has [its own page](docs/features/factory/checks/checks-side-by-side.md). A company has nothing to do.

**In the demo:** I made cards #921 to #925. The real Claude mended three of them in short turns. The builder stayed off.
