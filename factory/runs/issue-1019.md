# A merged card in Done no longer counts as waiting

Kobble now looks once more at the pull request of a card in Done that it last saw as open. Once it is merged or closed, Kobble remembers that. You don't have to restart it.

- [x] Seen in the running product before the fix: a card merged outside Kobble moved to Done, and Kobble still held its pull request as "open" after reading the board again.
- [x] Same steps after the fix: the card went from "open" in Review to "merged" in Done.
- [x] It also works with Bolt switched off.
- [x] A test does the same, and fails without the fix.

**What you can see has changed since your report.** The "Pull request" / "Merged" button you saw on the board cards (0.16.7) has since been taken off them, so there is no before and after picture. When you open a card, its panel already says "Merged". What this fixes now is what Kobble remembers underneath, which other apps connected to Kobble read: they were never told "merged" for such a card.

**One choice I made:** if somebody moves a card to Done while its pull request really is still open, Kobble keeps saying "open", because that is true. It looks again at each reading until it changes.

The demo used the board and code kept on this computer in place of GitHub, and a made-up AI. I did not try it on a real GitHub project. In the demo I made cards #921 and #922 and switched Bolt on for a while (it began the demo's card #48), then off again.

To ask of the team: add an example settings file (`.env.example`) to the dashboard and the server, as a copy gets none.
