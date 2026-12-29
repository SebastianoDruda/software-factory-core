# Sprocket now says why it could not answer

When Sprocket's chat cannot answer, the reason shows under your question, with **Try again**.

![Sprocket's chat with the reason and Try again under a question](issue-1338-why.png)

- **Try again** asks your last question once more. It shows only once, and keeps its pictures.
- If Sprocket had already changed something before it stopped, it is told not to do it again.
- The chat during setup does the same. The setup step shows the line too, so you see it with the chat closed.
- With Codex, the line now names Codex. A missing Codex used to be reported as "update Codex".

The cause was the one on the card: the typed chat never showed the reason the server sent.

## Checked

- [x] A question too long for the AI: the chat said "Sprocket stopped: Prompt is too long", with Try again
  Tried in the running copy. The long text was swapped in as a short question left the browser. A million characters went through fine, so it took about 5.7 million.
- [x] Try again asked once more, the question stayed there once, and a new short question made the line go away
- [x] Try again after Sprocket had changed something tells it not to do it twice
  In a test with a pretend AI, not with a real one.
- [x] The chat during setup, and the setup step on the very first question, show the reason and Try again
  In page tests only.
- [x] A missing Codex is reported as not on this computer
  Run with a program path that does not exist.
- [ ] Claude Code missing or signed out, by hand
  It cannot be removed from this computer. The page test uses the server's words for it.
- [ ] A signed-out Codex, by hand
- [ ] German and Italian wording on screen

## Good to know

- Try again is gone after Kobble restarts, like the reason itself.
- Where the message is too long, Try again fails the same way. Start over, or ask something shorter.
- For developers: a failed Codex turn now carries `by: "codex"`, and there are two new routes, `/api/kobble/support/again` and `/api/setup/again`. Nothing for a company to do.
- I asked the real AI three short or oversized questions in the demo, then cleared the chat.
