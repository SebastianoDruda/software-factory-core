# A finished build is kept when GitHub's hourly limit runs out

When the limit is used up just as **Build** or **Try it** ends, the step is now recorded as finished. The card waits, then goes on with the next step instead of doing it again. Nobody has to change anything.

The cause: each look-up of the card's folder asked GitHub for the name of the main branch. It is now asked once per job.

I ran a real Kobble server with its builder and git, with stand-ins for GitHub and Claude, so no real hourly limit was used up. Unlike the new tests, my GitHub stand-in refused **every** request while the limit was used up, as the real one would. I moved the clock on 16 minutes instead of waiting, and did not restart Kobble.

| Limit runs out as Build ends | Claude was asked to |
| --- | --- |
| Without the fix | build, build again, try |
| With the fix | build, try |

- [x] Limit used up as Build ends: the card waits, then carries on by itself and builds once

  Build was recorded as passed and the card stopped at the Quick check, with "Paused … GitHub's hourly limit for this account is used up". After the wait it went from the Quick check to **In review**.
- [x] Without the fix, the same run builds twice

  Build was recorded as stopped and ran again after the wait.
- [x] Limit used up as Try it ends: it is not run a second time

  Try it was recorded as passed. After the wait the card opened its pull request and reached **In review**.
- [x] A folder look-up that fails once is asked again

  Seen in the new test. The three new tests pass.
- [ ] Against the real GitHub with its limit really used up

  That would block the owner's own account for up to an hour.

Good to know:

- While the limit is used up, the finished work is still not saved to GitHub; it stays on this computer until the card carries on. The plan expected it to be saved. This is #1444.
- A card paused while fixing red tests may still start at Build again (#1445). I did not try this.
