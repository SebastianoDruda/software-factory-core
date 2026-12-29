# A card's builder steps now clean up their temporary files

**What is different:** each step Bolt or Mimic takes on a card gets its own temporary folder. Kobble removes it when the step ends, also when the step failed or was stopped, and its log names what was left in it. You have nothing to set up.

## Tried on the demo, with the real Claude, on Linux

- [x] A card that leaves temporary folders leaves nothing behind

  Demo card #921 asked for one folder made with `mktemp -d` and one with Node, and not to remove them. Both landed in the step's folder. They were gone after Build, and again after the feature check. The log said: `The step left these behind: shop-XzbaiK, tmp.9yxNRKzOBf`.

  ![The demo card after its feature check, naming the folders it made, which are now gone](issue-1400-demo-card.png)

- [x] Stopping a card in the middle of a step removes its folder too

  Demo card #922: I saw its `tmp.` folder on disk, then pressed Pause twice quickly. The card was held, the folder was gone, and the log named it.

- [x] Kobble's own tests and test browser run inside a step

  One test failed at first: the screenshot test's browser did not start, because the step's folder made a path too long. I fixed it (one line in the tests' setup), and then all tests passed with a step's folder and settings.

- [x] Other cards' folders, programs still running, and folders left after a crash

  Checked by the tests only, which passed.

- [x] Codex gets the step's folder too

  Seen by the builder, not repeated by me: one short run on Linux.

## Not tried

- [ ] A Mac
  <!-- software-factory:needs mac -->

  Two things could go wrong there. A plain `mktemp -d` may ignore `TMPDIR`, so those folders would still be left behind. And a Mac's temporary folder already has a long path: by my count, a product whose tests start the **full** Chromium (not the usual headless one) would not start it inside a step.

- [ ] Windows
  <!-- software-factory:needs windows -->

## Seen happening first (by the builder)

A demo card left `/tmp/tmp.O5gnUsgdEE` behind on the old code. Bolt first asked whether it could write outside its copy, and did so once allowed. Which command made your original stray folder is still unknown.

## Good to know

- A path written out in full, such as `/tmp/name`, is still not caught.
- The step's folder also wins over a temporary folder set in your own Claude Code settings.
- Not included: Doodle, Sieve, the Expert, the personas, and Kobble's own run of a product's checks. They work as before.
- On Kobble itself, the log will often name `kobble-test-compiled`. That is a cache of its own tests, now rebuilt in each step.

## Left on your computer

The builder could not delete these from its trials. All are safe to delete:

- `/tmp/tmp.O5gnUsgdEE`
- in `~/.cache/claude-tmp/`: `tmp.Zrx48Aek5j`, `tmp.5W83ltAlLc`, `kobble-trial-gM1dfU`

In the demo project I made cards #921 (in Review) and #922 (held), and moved #48 and #49 to Backlog. Bolt is switched off there again.

## For the pull request

A run may now name a `tempFolder` (`RunOptions`, part of the core's published API), and the log has a new event, `step.temp-removed`. Companies have nothing to do.
