# A card's work is saved even when GitHub's hourly limit is used up

When a job stops under the limit, its unfinished work now goes to GitHub at once, so another computer can carry on with it. Saving now uses only git. A company has nothing to do.

**Cause, proven before the fix:** saving first looked up the card's folder, and that asked GitHub for the main branch's name. The new tests failed on the old code with `Could not save the work so far: Error: API rate limit exceeded`.

## Seen in the running product

GitHub and Claude were stand-ins: the demo's board on this computer, its pretended limit and its made-up agent.

- [x] Before the fix: the card paused under the limit, and the remote had only `main` and the claim. Its two commits were only in the card's folder.
- [x] After the fix: the same run had `refs/kobble/saved/issue-922` on the remote at the pause, with both commits.
- [x] When the limit opened again, the card went on to Review. Its branch was pushed and the saved work was removed.

## Covered by tests

- [x] A build stops under the limit: the work is saved, and a second computer takes over and has it.
  - A closing Kobble saves through the same call, so this test covers it too.
- [x] A folder is cleared away under the limit: its work is saved first, then the folder goes.
- [x] The checks near the change pass.

## Not tried

- [ ] The real GitHub, and two real computers.

## Differences from the plan

- The small helper is in `saved-work.ts`, so that clearing a prototype's folder uses it too.
- The plan's first two tests are one, because both stops save the same way.

`docs/features/factory/copies/build-copies.md` now says that saving uses only git.
