# A finished build is kept when GitHub's hourly limit runs out

When the limit is used up just as **Build** or **Try it** ends, the step is now recorded as finished. The card waits, then goes on with the next step instead of doing it again. Nobody has to change anything.

The cause was as the plan said: each look-up of the card's folder asked GitHub for the name of the main branch. It is now asked once per job.

- [x] It happened in a running Kobble before the fix
  The real server, GitHub add-on, builder and git, with stand-ins for GitHub and Claude, so no real hourly limit was used up. Build was recorded as stopped, and after a restart Claude was asked to build a second time.
- [x] The same run after the fix
  Build passed, and the card stopped at the Quick check. After a restart it went on from the Quick check, and Build was not asked again.
- [x] Limit used up as Build ends: after the wait the card carries on by itself and builds once (new test, failed before the fix)
- [x] Limit used up as Try it ends: it is not run a second time (new test, failed before the fix)
- [x] A folder look-up that fails once is asked again (new test)
- [x] Existing tests for pauses, restarts and GitHub hiccups pass
- [ ] Against the real GitHub with its limit really used up
  That would block the owner's own account for up to an hour.

Good to know:

- In the running Kobble I restarted it to end the wait. Waiting by itself was checked only in the tests.
- **Not fixed here:** while the limit is used up, the finished work is still not saved to GitHub. It stays on this computer until a later job ends. The plan expected it to be saved. This is now #1444.
- A card paused while fixing red tests may still start at Build again. I only saw this in the code, and filed it as #1445.
- As the plan said, a Build that ends with "nothing to do" still has to ask GitHub.
