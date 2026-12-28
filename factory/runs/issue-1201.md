# #1201 Cards tested together wait for GitHub before they are merged

**What is different**

- After the push, Kobble waits until GitHub has seen the pushed commit and knows whether it can be merged. Then it merges. A "not mergeable" without a clash is tried again, for about two minutes in all.
- While it waits, each card says **Waiting for GitHub**, and **Stop** works.
- A real clash or any other refusal ends at once. The card's run says GitHub's reason, and the cards go one by one.
- If main or a card's branch moves during the wait, nothing is merged: they are put together and tested again.

![A card waiting for GitHub, with Stop](issue-1201-waiting.png)

*The picture's state was fed into the page by hand: the made-up board cannot wait on GitHub.*

**Checked**

- [x] GitHub first doesn't know, then says yes: merged once, tested once (pretend GitHub)
- [x] First merge refused as not mergeable, second works: the same
- [x] A real clash ends at once, the card's branch is unchanged, the reason is on the run
- [x] Another refusal is not waited on; a lasting "not mergeable" gives up after two minutes
- [x] Main moving during the wait never puts an untested state on main
- [x] Stop during the wait leaves that card out
- [ ] Confirm the cause on a throwaway GitHub repository
  Not done: no repository for trying is set up for this copy (`KOBBLE_TRY_GITHUB`). The fix follows what you saw by hand on 27 Dec.
- [ ] Two pull requests merged together five times in a row on real GitHub
  Not done, for the same reason.

**What I'm unsure about**

- The exact words GitHub uses when it refuses come from the two refusals on this card ("Pull Request is not mergeable"). Another wording would not be tried again.
