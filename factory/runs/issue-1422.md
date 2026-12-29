# A pressed button now shows at once that it works

**Run the checks**, **Save** in Settings › AI models and removing a house rule now spin from the press until the answer, and take no second press. So do other buttons with the same or a similar fault. Kobble's lint now refuses the line that caused it.

Right after the press of **Run the checks**:

![Run the checks spinning](issue-1422-pressed.png)

Then the line is there:

![Mimic is trying 1 thing on this computer](issue-1422-trying.png)

- [x] Run the checks spins until "Mimic is trying …" is there

  Seen in the running app on a made-up demo card with real code. The button went from the press straight to the line, with no moment where it looked idle. Claude was pretended out of reach, so no AI run was spent.

  If refused (a made-up refusal, seen while building), the button comes back and says why:

  ![The button is back, with the reason under it](issue-1422-failed.png)

- [x] Save in AI models is busy at once, takes no second press, and comes back when it fails

  Pressed twice with a slow answer: one save was sent, and the choice was still there after a reload. With the connection cut, the button came back with "Not saved".

  ![Save spinning](issue-1422-save.png)

- [x] Removing a house rule is busy at once, takes no second press, and comes back when it fails

  The same three checks, in Settings › AI models under Your house rules.

  ![The second rule's × spinning](issue-1422-rule.png)

- [x] Lint refuses `void` in the action of a button, also through `onRun`, `onStop` and `onSave`

  Its tests pass, and so do the tests for the three buttons. Going to a page and copying are still allowed.

- [~] Others fixed the same way

  In the app I saw only the arrows in Settings › Stages: a spinner, one send for two presses, and the order changed.

  Not each pressed: Start on Home; Not now (setup and phone); phone check; Let in; the Shipping page's connect and Run again; Stop on Try it; Jira's two steps; Sieve's Yes, No, Explore, Try it out and Add as a signal; Mimic's Send them in; the setup answer and live app forms; Sprocket's example questions and Try again.

## Left as they are

- **Plain controls that are not the shared button.** They can't spin, and the lint rule does not cover them:
  - Take back and Put back under Sieve's Finished
  - the small controls on Planning's board (remove, bring back, versions, choices, start over)
  - Sieve's plan answers, Sprocket's Start over and choices, Forget in a chat
  - setup's tiles for the look and how far the product is, "Switch on" on Home
  - Doodle's quick questions, which already dim or mark what was picked
- **Buttons that already show the press their own way:** Merge, Resolve, Sync now, Ship, adding a release line, Delete on a card, Try it (a tab opens).

If the plain controls should spin too, that is a card of its own.

## Worth knowing

- Found beside this card, and filed as #1472: while Mimic waits for Claude to be reachable, **Stop** dims but the run only ends at the next try, up to 5 minutes later.
- While building, one press of **Run the checks** reached the demo server by mistake, on made-up card #901. It left a comment there; no AI run started.
- A button's spinner sits beside its icon. On small icon-only buttons it fits, but is snug.

Learned: a button that sends something is tried with a slow answer and looked at right after the press (in `docs/design/patterns/waiting.md`, as the plan asked).

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
