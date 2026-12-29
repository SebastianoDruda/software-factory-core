# A refused card or arrangement no longer shows as put on the board

When the board refuses a card or an arrangement, its step is now taken out of Doodle's list. A refused call to the Expert is taken out too. Chats already kept stay as they were.

![The ticket's steps done again: the board refused both, and the list shows neither](issue-1329-after.png)

- [x] The ticket's steps with the real Doodle: the list shows neither "Put a card on the board" nor "Arranged things on the board", also after a reload
      The list read "Looked at the team's cards" and "Wrote on the plan", and Doodle's words said the board refused both.
      This was in the demo project. Doodle also renamed exploration X-1 there, to "The basket is still there when people come back to pay".
- [x] A refusal takes out its own step, also when several steps started at once
      Tested with a pretend Claude Code. A step that worked stays when its repeat is refused, and a card refused and then accepted shows once.
- [x] Doodle on Codex: a refused call is reported too
      The plan's guess holds. One real Codex turn (gpt-5.6-luna) against a tool that refuses reported the refusal with the same id as its step.
- [x] Three of the new tests fail on the old code and pass now; lint, types and the tests near the change pass

What I noticed:

- When the Expert is called but cannot look, Kobble answers Doodle in words rather than with a refusal, so "Asked the Expert" stays. Doodle is told to say that it could not look.
- On Codex, only refused tool calls are reported, not commands that fail.
- The refusal tests moved to their own file, because the old one had reached the size limit.
- The lesson "Sketches and the product's look" now says that a new tool which changes something goes into the list of steps a refusal takes out.
