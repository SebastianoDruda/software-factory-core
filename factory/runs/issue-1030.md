# A card handed to the merge queue now says it is not merged yet

**The card was not merged twice.** When `main` has moved, or another card is merging, a build does not merge. It passes the card to the merge queue, which brings `main` in, runs the checks and merges. That matches what was reported: a second run of about 4 minutes, seconds later. But the build's **Merge** step was recorded as "passed", with nothing beside it, so it looked done already.

What is different:

- The build's **Merge** step now says "Not merged yet" and why: `main` moved, the code changed since its tests, or another merge is ahead.
- History no longer counts that merge job as a second attempt at the card.
- The summary that looking back reads now names a merge job, so it should not report this as work done twice again.

The merge itself works as before. A company has nothing to do.

- [x] A handed-off card's record says why it is not merged yet, and its merge job is not a second attempt
      A test runs the real build and merge queue with a made-up board and AI, with `main` moving during the checks. Before the fix the note was empty.
- [x] A card that is already merged is not merged again
      This was already so, by reading the code: a merge job first checks that the pull request is still open, and a new build checks whether it is merged. So I did not add Sieve's suggested check.
- [ ] Seen in the running product
      Not tried: it needs a real build during which `main` moves, and the AI in this copy is made up. The History page itself did not change.

What I am unsure about: the report came from another computer on Kobble 0.16.7, and I could not see its records. The cause above is inferred from the steps it names and reproduced here.

I also moved the reading of the computer's sleep log into its own file, to stay within the file size limit.
