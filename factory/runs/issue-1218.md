# Doodle's steps now say what Doodle did

Five steps showed as "Used a tool": looking at the board, writing the plan, working on the running app, keeping an idea and handing off. Each now has its own words and icon in English, German and Italian, also in chats saved before.

Before:

![The chat with four steps saying Used a tool](issue-1218-before.png)

After, the same chat:

![The same chat, the steps now say Wrote on the plan and Kept an idea as a signal](issue-1218-after.png)

German, a saved chat with all five:

![Five steps in German](issue-1218-saved-de.png)

- [x] Seen before the fix in the running copy: 5 of 11 steps said "Used a tool"
- [x] That same chat reads right after the fix
- [x] A saved chat with all five steps reads right in English, German and Italian
- [x] A step with no words is not shown or counted, and "Used a tool" is gone (seen in the saved chat and tested)
- [x] The line shown while Doodle works says "Writing on the plan" (watched in a real turn)
  It did not name these tools either, and also missed any tool that says what it is about. All of Doodle's tools are named there now; only this one was watched live.
- [x] A refused plan write, app run, kept idea or hand-off leaves no step, and the earlier one that worked stays (tests only)
- [x] A new Doodle tool without words makes a test fail
- [~] The small chat window
  It draws the chat with the same parts as the big one (checked in the code). I did not open it.

## What turned out differently from the plan

- A question was not the cause: its step is already hidden, as the plan guessed.
- The line shown while Doodle works needed more than new names: it could not read a tool line that says what it is about.

## Left as it is

- A refused card or arrangement still shows as done. The plan did not include it, so it is card #1329.

Tried with the real Claude in the demo project: two short Doodle turns in a new exploration (X-7), which also kept the idea S-0012. For the saved-chat check I wrote a chat by hand into exploration X-3 there.
