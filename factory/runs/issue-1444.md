# A card's work is saved even when GitHub's hourly limit is used up

When a build stops under the limit, its work now goes to where the code lives at that stop, so another computer can carry on with it. Saving now uses only git. Nothing on screen changes, and a company has nothing to do.

I ran it in the demo. **GitHub and Claude were stand-ins:** the demo's board and git remote on this computer, its pretended limit and its made-up agent.

- [x] A card that pauses under the limit has its work saved at once

  I let the limit run out just as Build ended on card #921. The card paused at 08:07:25, and the remote then had the saved work before the limit opened again at 08:09:24:

  ```
  refs/heads/main
  refs/kobble/claims/issue-921
  refs/kobble/saved/issue-921
  ```

  The saved work held the card's commits and all the files the build had changed.

- [x] The card carries on when the limit opens, and tidies up

  It reached Review by itself. Its branch was on the remote and the saved work was removed.

- [x] The cause is fixed, not covered up

  Saving no longer asks GitHub for anything. I put the old `card-copies.ts` back for one run: the two new tests failed, one with `Could not save the work so far: Error: API rate limit exceeded`. With the fix, all 5 tests in that file pass.

- [x] Another computer carries on from the saved work, changes not committed too

  Seen in the test with two computers, not in the demo, which has only one. The second computer took the card over and had the unfinished file.

- [x] A folder cleared away under the limit has its work saved first

  Seen in the test only.

- [~] Kobble closing while the limit is used up saves the work too

  Closing saves through the same call the test uses. I did not close a running Kobble to watch it.

- [ ] The real GitHub, and two real computers

  Not tried. The limit and the second computer were only pretended.

In the demo I used the `interrupted` and `github-limit-after-build` cases, moved #48 and #49 to Backlog so Bolt took only the new card, and switched Bolt off again afterwards.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
