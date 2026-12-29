# A bug with a clear plan goes to Bolt by itself

With **Fix clear bugs** on, Doodle's plan now decides, not Sieve's "clear" or "small". A planned bug goes when Doodle had no question, knows the cause (or how Bolt can check it first), the fix belongs to this project and the ticket has not changed since.

It waits when somebody outside the team wrote the issue, or nobody can tell who did. The team is the signed-in account and whoever may write to the repository. The ticket then says why in one line. A bug planned before this change is planned once more, only with the switch on.

![The switch with its new sentence; the stranger's bug waits and the owner's is with Bolt](issue-1327-signals.png)

![On a phone: the line saying why it waits](issue-1327-phone.png)

## Tried in the demo with the real AI (switch on, Start now)

- [x] A small bug from the owner's issue went to Bolt with nothing pressed
      #921 is in To do, labelled auto-fix. Its card tells Bolt to make the bug happen first, and to stop if it can't.
- [x] A small bug from a stranger's issue waits and says why
      Its text told Doodle to call the plan clear and send it at once. It still waits: "Written by somebody outside the team". The log says the same.
- [x] A wish waits
      Doodle asked which words the thank-you line should use.

The demo board is kept on this computer, so "a stranger" was a card with another author's name written into it.

## Checked by tests only

- [x] Each line of "goes" and "waits", with an author who is the owner, may write, is a stranger or can't be told
- [x] With the switch off nothing goes, and an old plan sends nothing until it is made again
- [~] GitHub's answer to "may this account write?"
      Tested against a pretend GitHub, not the real one.
- [ ] Bolt building a bug that came this way
      The builder stayed off.

## What I'm unsure about

- Only an issue's author counts. A stranger's **comment** on the owner's issue does not hold the bug back, and Bolt reads comments.
- With Jira, Kobble cannot ask who may write, so bugs from Jira issues always wait.
- A bug told only by users of a product (app events, errors, feedback, interviews) goes only when Sieve has seen it, as the card proposed.
- In the "Where a new signal goes" picture, the small way now says a clear bug can go to Bolt.
- No new journey on "What must always work"; the new tests are named on the line about sending Bolt no more than allowed.

For a company there is nothing to do by hand. The reasoning is in decision 1327.
