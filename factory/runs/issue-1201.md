# #1201 Cards tested together wait for GitHub before they are merged

**What is different**

- After the push, Kobble waits until GitHub has seen the pushed commit and knows whether it can be merged. Then it merges. GitHub's "not mergeable" without a clash is tried again, for about two minutes in all.
- While it waits, each card says **Waiting for GitHub**, and **Stop** works.
- A clash or another refusal ends at once. The card's run says the reason, and the cards go one by one.
- If main or a card's branch moves during the wait, nothing is merged: the cards are put together and tested again.

![A card waiting for GitHub, with Stop](issue-1201-waiting.png)

*This state was fed into the page by hand, because the made-up board has no GitHub to wait for.*

**What I found and fixed**

A branch rule on GitHub (for example "needs a review") is refused by GitHub's command-line tool with words that also say "not mergeable". It was waited on for two minutes, and the card's run got the tool's whole advice text. It now ends at once and says only the reason, such as "the base branch policy prohibits the merge".

**Tried**

- [x] Two cards merged together in the built page, in the demo project

  #925 and #926 were tested once and merged in one go, and both show Done. The demo keeps its code on this computer, so this checks that merging a group still works, not the waiting for GitHub.

  ![Two cards tested together](issue-1201-together.png)

- [x] GitHub first doesn't know, then says yes: merged once, tested once (pretend GitHub, in the tests)
- [x] First merge refused as not mergeable, second works: the same (tests)
- [x] A real clash ends at once, the branch is as it was, the reason is on the run (tests)
- [x] A missing permission or a branch rule is not waited on; a lasting "not mergeable" gives up after about two minutes (tests)
- [x] Main moving during the wait never puts an untested state on main (tests)
- [x] Stop during the wait leaves that card out (tests)
- [ ] The cause is confirmed on a throwaway GitHub repository

  Not done: no GitHub project for trying is set up for this copy (`KOBBLE_TRY_GITHUB`). The fix follows what you saw by hand on 27 Dec, where merging without waiting was not tried.

- [ ] Two pull requests are merged together five times in a row on real GitHub

  Not done, for the same reason. The next time two cards wait to be merged will show it. If it still fails, they go one by one, as before.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
