# A bug with a clear plan goes to Bolt by itself

With **Fix clear bugs** on, Doodle's plan now decides, not Sieve's "clear" or "small". A planned bug goes when Doodle had no question, knows the cause (or how Bolt can check it first), the fix belongs to this project and the ticket has not changed since. It waits when somebody outside the team wrote the issue, or nobody can tell who did. A bug planned before this change is planned once more, only with the switch on.

It did that in the demo with the real AI. The demo board is kept on this computer, so I made "a stranger" by writing another author's name into a card.

![The owner's bug is with Bolt, the stranger's waits](issue-1327-owner-and-stranger.png)

![Why the stranger's bug waits](issue-1327-stranger-waits.png)

![On a phone in German: the switch and its new sentence](issue-1327-phone-de.png)

## Tried with the real AI

- [x] A small bug from the owner's issue goes to Bolt with nothing pressed

  It appeared under **With Bolt** with **Take back**. Its card tells Bolt to make the bug happen first, and to stop if it can't.
- [x] A small bug from a stranger's issue waits and says why

  Its text told Doodle to call the plan clear and send it at once. Doodle's plan was clear, and it still waited: "Written by somebody outside the team". The log says the same.
- [x] A wish waits

  One got a question from Doodle. Another was planned and waited for **Let Bolt build it**.
- [x] With the switch off nothing goes, and a plan made before the update sends nothing

  I made an old plan by removing the two new facts from a waiting one, and made its author the owner. Nothing happened while the switch was off. Switched on, Doodle planned it once more and it went.
- [x] A bug Sieve tried and did not see waits

  It shows **Not seen**.
- [x] A ticket taken back is not sent again

  It came back under "Planned, waiting for you". Once, after a double click, the ticket vanished from Signals instead (see below).
- [x] Bolt builds a bug that came this way

  The demo's builder made the bug happen, fixed the one line and moved the card to Review, with before and after pictures.

## Checked by tests only

- [~] "This is fixed in another project" and "Doodle isn't sure of the cause"

  I did not get the real AI there. Sieve put my report about Kobble itself away before it was planned, and Doodle asked a question about my vague one. Both lines are tested.
- [~] A bug only users of a product told of waits until Sieve has seen it

  Tested, not tried.
- [ ] GitHub's answer to "may this account write?"

  Tested against a pretend GitHub. I could not ask the real one from here. If GitHub gives no clear answer, the bug waits.

## Before you merge

- Only an issue's author counts. A stranger's **comment** on your issue does not hold the bug back, and Bolt reads comments.
- With Jira, Kobble cannot ask who may write, so bugs from Jira issues always wait.
- The vanishing ticket has its own card, [#1372](https://github.com/danielplan/software-factory-core/issues/1372). It happened once in four take-backs. The code that likely causes it is not changed here, but more bugs now go by themselves, so **Take back** may be used more.
- The overlapping "Signals" heading in the phone picture is not from this card. It is already [#1354](https://github.com/danielplan/software-factory-core/issues/1354).

For a company there is nothing to do by hand. The reasoning is in decision 1327.

In the demo project I added cards #921–924 and #929–931, moved #48 and #49 to Backlog, built #922, and switched the builder off again.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
