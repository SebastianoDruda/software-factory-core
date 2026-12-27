# A merged card in Done no longer counts as waiting

It works. Kobble now looks once more at the pull request of a card in Done that it last saw as open, and remembers when it has been merged. You don't have to restart it.

- [x] A card merged outside Kobble and moved to Done shows as merged at the next reading

  In the demo, with Bolt on, card #921 was "open" in Review. I merged it outside Kobble, moved it to Done and had the board read again: Kobble then held it as "merged".

- [x] A card moved to Done while its pull request is really still open catches up once it is merged

  Card #922 stayed "open" in Done, which was true. After the merge, **Read it again** changed it to "merged".

- [x] The card's panel says "Merged"

  ![The panel of card #922 in Done, with its pull request marked Merged](issue-1019-panel.png)

- [x] The new test fails without the fix

- [ ] It works on a real GitHub project

  The demo keeps its board and code on this computer. To see it on GitHub: with Bolt on, merge a card's pull request on GitHub, then press **Read it again**. The card's pull request should count as merged, also if the card reached Done in the same moment.

**What you can see has changed since your report.** The "Pull request" / "Merged" button you saw on the board cards (0.16.7) has since been taken off them, so there is no before and after picture. The panel of a card already reads the pull request itself. What this fixes is what Kobble remembers underneath, which is also what it passes on to other apps connected to it. I did not try such an app.

Bolt's build reported that it saw the fault in the running demo before fixing it. I saw it only through the test.

**Left running:** I was not allowed to stop the demo server I started for this copy (port 20199, process group 3445437). Bolt is switched off in it. You can stop it with `kill -TERM -- -3445437`.

**To ask of the team:** add an example settings file (`.env.example`) to the dashboard and the server, as a copy gets none.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
