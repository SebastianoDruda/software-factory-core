# A pressed button now shows at once that it works

**Run the checks**, **Save** in Settings › AI models and removing a house rule now spin from the press until the answer, and take no second press. So do other buttons with the same or a similar fault. Kobble's lint now refuses the line that caused it.

Before:

![A card in Review before the change](issue-1422-before.png)

Right after the press of **Run the checks**, with the answer held back:

![Run the checks spinning](issue-1422-pressed.png)

Refused (a made-up refusal): the button comes back and says why.

![The button is back, with the reason under it](issue-1422-failed.png)

- [x] Run the checks, Save and removing a house rule are busy at once, take no second press, and come back with the reason when refused
  - A test for each, with the answer held back. All three fail on the old code.
  - Run the checks was also seen in the running app, with a made-up refusal. The house rule spinner was seen with a made-up rule.
- [x] Lint refuses `void` in the action of a button, also through `onRun`, `onStop` and `onSave`
  - It refused both old lines of the review box. Going to a page and copying are still allowed.
- [~] Run the checks spins until "Mimic is trying …" is there
  - The server queues the card before it answers, and the page waits for the card to be read again. The successful press was not watched in the app.
- [~] Others fixed the same way
  - Start on Home; Not now (setup and phone); phone check; Let in; the Shipping page's connect and Run again; stop Try it; Jira's two steps; Sieve's Yes, No, Explore, Try it out and Add as a signal; Mimic's Send them in; the setup answer and live app forms; Sprocket's example questions and Try again.
  - All page tests passed before main was brought in (627). After it, the tests near the change and Sprocket's pass. These buttons were not each pressed in the app.
  - Main meanwhile made a refused send to Sprocket say why. Both are kept: the message shows, and the promise is handed back.

## Left as they are

- **Plain controls that are not the shared button.** They can't spin, and the lint rule does not cover them. Each would need its own look for waiting:
  - Take back and Put back under Sieve's Finished
  - the small controls on Planning's board (remove, bring back, versions, choices, start over)
  - Sieve's plan answers, Sprocket's Start over and choices, Forget in a chat
  - setup's tiles for the look and how far the product is, "Switch on" on Home
  - Doodle's quick questions, which already dim or mark what was picked
- **Buttons that already show the press their own way:** Merge, Resolve, Sync now, Ship, adding a release line, Delete on a card (it leaves at once), Try it (a tab opens).

If the plain controls should spin too, that is a card of its own.

## Worth knowing

- Checking this, one press of **Run the checks** reached the demo server by mistake, on made-up card #901. It stopped at once because the card has no branch, so Mimic never started on it. It left a comment on that demo card.
- A button's spinner sits beside its icon, also on small icon-only buttons. It fits, but is snug.

Learned: a button that sends something is tried with a slow answer and looked at right after the press (in `docs/design/patterns/waiting.md`, as the plan asked).
