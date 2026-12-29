# A card's builder steps now clean up their temporary files

**What is different:** each step Bolt or Mimic takes on a card gets its own temporary folder. Kobble removes it when the step ends, also when the step failed or was stopped, and its log names what was left in it. You have nothing to set up.

## Seen happening first

I made it happen on the demo before changing anything. A small card (#921) asked for a script that keeps a copy of the README in a `mktemp -d` folder. After Build and the feature check, `/tmp/tmp.O5gnUsgdEE` was still on the computer.

It was not quite the plan's story: Bolt first **asked** whether it could write outside its copy, and made the folder once I said yes. That rule is only words. Which command made your original stray folder is still unknown.

## Tried

- [x] The same demo card on the new code (#926) left nothing behind
  Build's step folder was gone when the card reached Review. The log said: `The step left these behind: node-compile-cache, tmp.iCiG9sIvk4`. Node makes `node-compile-cache` by itself, so I then left such caches out of that line (checked by a test, not by a third demo card).
  The feature check marked "the kept copy is there for comparing" as failed, which is right: that card asked for a temporary folder to be kept, and Kobble now removes it.
- [x] Codex: a command got the step's folder, and `mktemp -d` landed in it
  One short run on Linux, on `gpt-6.2-sol`.
- [x] A test browser starts with its temporary folder set as a step sets it
- [x] A failed step, another card's folder, a program still running, and a folder left after a crash (tests)
- [ ] A Mac
  A plain `mktemp -d` there may ignore `TMPDIR`. If it does, those folders are still left behind, and nothing here covers it.
- [ ] Windows

## Good to know

- A path written out in full, such as `/tmp/name`, is still not caught.
- The step's folder also wins over a temporary folder set in your own Claude Code settings. This computer has one, which is why the folder is passed to Claude Code in two places.
- Not included: Doodle, Sieve, the Expert, the personas, and Kobble's own run of a product's checks. They work as before.

## Left on your computer by my trials

I may not delete outside my copy, so these are still there. All are safe to delete:

- `/tmp/tmp.O5gnUsgdEE` (the reproduction)
- in `~/.cache/claude-tmp/`: `tmp.Zrx48Aek5j`, `tmp.5W83ltAlLc`, `kobble-trial-gM1dfU`

In the demo project I made cards #921 and #926, and moved #48 and #49 to Backlog. Bolt is switched off there again.

## For the pull request

A run may now name a `tempFolder` (`RunOptions`, part of the core's published API), and the log has a new event, `step.temp-removed`. Companies have nothing to do.
