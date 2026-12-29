# Doodle's steps now say what Doodle did

Five steps showed as "Used a tool": looking at the board, writing the plan, working on the running app, keeping an idea and handing off. Each now has its own words and icon in English, German and Italian, also in chats saved before. A step with no words is left out.

Before:

![The chat with four steps saying Used a tool](issue-1218-before.png)

After, the same chat:

![The same chat, the steps now say Wrote on the plan and Kept an idea as a signal](issue-1218-after.png)

A new real turn with Doodle, tried after the build:

![Twelve steps, each saying what Doodle did](issue-1218-live-turn.png)

- [x] No step says "Used a tool" any more
  Seen in a new real turn (12 steps, all named) and in a saved chat. The build step saw 5 of 11 steps say "Used a tool" before the fix.
- [x] A saved chat with all five steps reads right in English, German and Italian

  ![The five steps in English](issue-1218-saved-en.png)
  ![The five steps in German](issue-1218-saved-de.png)
  ![The five steps in Italian](issue-1218-saved-it.png)

- [x] A step with no words is not shown or counted
  The saved chat held made-up tools and a question step: none appeared, and "5 steps" counted only the five.
- [x] The small chat window shows the same lines

  ![Doodle in the small window over the Signals page](issue-1218-small-window.png)

- [x] While Doodle works, the line says what it is doing
  Watched: "Looking at the team's cards", "Keeping an idea as a signal", "Writing on the plan". The other new lines are checked by tests only.
- [~] A refused plan write, app run, kept idea or hand-off leaves no step, and the earlier one that worked stays
  Checked by tests only: I could not make a real tool refuse on purpose.

## What turned out differently from the plan

- Asking a question was not a cause: its step is already hidden.
- The line shown while Doodle works needed more than new names: it could not read a tool line that says what it is about.

## Left as it is

- A refused card or arrangement still shows as done. The plan did not include it; it is card #1329.

Tried with the real Claude in the demo project: one turn in exploration X-3, which also kept the idea S-0012. For the saved-chat check I wrote a chat into X-3 by hand. The demo's made-up board and data stood in for real ones.

This card is a bug.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fplanning%22%2C%22setUp%22%3A%22%22%7D -->
