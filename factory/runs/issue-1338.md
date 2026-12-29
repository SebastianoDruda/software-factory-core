# Sprocket now says why it could not answer

When Sprocket's chat cannot answer, the reason now shows under your question, with **Try again**. Before, the question stayed there alone.

![Sprocket's chat with the reason and Try again under a question](issue-1338-why.png)

After switching back to a model that works, Try again answered. The question is there once and the red line is gone:

![The same chat after Try again, with the answer](issue-1338-again.png)

## What I tried

I used the built page and the real Claude. To make it fail, I gave Sprocket a model that does not exist, and in the setup I sent an answer far too long to take.

- [x] Sprocket's chat says why it could not answer, with Try again

  It stays after reloading the page, fits a narrow window, and shows in German ("Sprocket hat angehalten: … Nochmal versuchen") and Italian ("Sprocket si è fermato: … Riprova"). The reason itself is in English, as Claude says it.

- [x] Try again asks the last question once more, and it shows only once

  I pressed it twice quickly: still one question, one answer.

- [x] The chat during setup does the same, and the setup step shows the line with the chat closed

  Tried on a throwaway project, which I removed afterwards. The line is long here because it is Claude's own wording. Try again fails the same way for a message that is too long.

  ![The setup step with the reason and Try again](issue-1338-setup.png)

- [~] If Sprocket had already changed something before it stopped, Try again does not do it twice

  I did not see this with a real AI, since I could not make it stop right after a change. The automated test with a pretend AI passes: the retry is told what was already done.

- [~] With Codex, the line names Codex

  I did not see it on screen. The test that starts a Codex which is not there passes.

- [ ] Claude Code missing or signed out

  Claude cannot be removed from this computer. The page tests use the server's words for it.

## Good to know

- Try again is gone after Kobble restarts, like the reason itself.
- With the setup chat open, the line shows twice: once on the step and once in the chat.
- I used the real AI a few times in the demo and the throwaway project, then cleared the chat and put Sprocket's model back.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fhome%22%2C%22setUp%22%3A%22%22%7D -->
