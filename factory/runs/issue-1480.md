# Settings now says when Codex does not run, instead of asking to sign in

With a Codex that does not run, Settings › AI models said "Sign in on this computer with codex login". Signing in could not help. It now says what is wrong and what to do.

**Before**, made to happen in the running product before any fix (Build's picture):

![Before: the Codex tile and the line under the models ask to sign in, although Codex does not run](issue-1480-before.png)

**After**, with a really broken Codex install:

![After: the tiles say Codex does not run, and the line says what to do](issue-1480-after.png)

![After, in German on a narrow phone screen](issue-1480-phone.png)

I installed Codex 0.180.0 into a scratch folder without its Linux part, so it was broken for real. For the other cases I used the computer's own Codex and small stand-ins. A temporary line in the demo's start script pointed Kobble at them; I took it out again.

- [x] A really broken Codex says it does not run, on the tile and under the models
      The advice holds: `--version` on that install fails too and says to install Codex again.
- [x] English, German and Italian, on a computer and a narrow phone screen
      The broken case, with nothing running off the side.
- [x] A Codex that is not on the computer says so
      "Not on this computer" and "Install Codex and sign in, then reopen Settings."
- [x] Signed out still asks to sign in
      With the real Codex and an empty sign-in folder: "Sign in on this computer with codex login". It still lists models then, as it did before.
- [x] A Codex that answers with an error counts as unknown
      A stand-in: "Sign-in status is unavailable" and "Reopen Settings to try again."
- [x] After a repair, coming back to the tab shows it at once
      I switched the broken Codex for the working one, went to Updates and back: "Signed in on this computer", with its models.
- [x] A broken Codex chosen and saved earlier does no harm on this page
      The tile says it does not run, and Save stays off until you change something.
- [x] The failed looks are in Kobble's log
      "Codex does not run: it ended at the look at account/read", without what Codex printed.

**What differs from the plan**

- The line for the docs went to the Settings page, not the kobolds page, which is at its size limit (Build's note).
- A signed-out answer that still lists models is kept for a minute, as before. So right after `codex login`, Settings can still ask to sign in for up to a minute.

**For companies:** new words in Settings, nothing to do. The core now also exports `CodexOutOfReach`.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsettings%2Fai-models%22%2C%22setUp%22%3A%22%22%7D -->
