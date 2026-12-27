# Opening a screenshot now waits until it is saved

An agent can ask for a screenshot and the picture in one go and gets the new picture. This works on Claude Code and on Codex, and agents have no new instruction to remember.

- **Cause:** both look early. Claude Code opens the picture alongside the screenshot, and Codex runs both from one script. I reproduced it with each before changing anything.
- **Codex:** it could be held in code, so no written instruction was needed.
- **Retake that fails:** opening that name is refused with "There is no new picture".
- **Cost:** opening any picture takes about half a second longer.
- **To know about Codex:** it only runs hooks it has been told to trust. Kobble now trusts its own waiting hook for each session, and no other.

## Checked

- [x] Real Claude Code and real Codex, with the real browser: a screenshot and an opening asked for together give the picture
- [x] Real Claude Code and real Codex, with a made-up slow browser: a retake that saves nothing is refused
- [x] Codex: a resumed conversation in the restricted, read-only kind of session is held too
- [x] New tests: waiting, a call that arrives late, a failed retake, a browser that never answers, and the Codex trust
- [x] Lint, type check, unused code, copy-paste, format, docs, and the 92 test files related to the change
- [ ] The full test suite: it takes longer than I can run here, so Kobble's own run is the first complete one

## Not sure about

- The half second is there for a screenshot that has not reached the browser yet when the picture is asked for. If something delays a browser call for longer than that, such as a team's own slow hook on it, the picture could still be opened early.
- A Codex too old to run the hook works as before, and the card's activity says so. I tried only Codex 0.180.
- A picture saved by a script (not by the screenshot tool) is waited for, but a failed retake by a script cannot be noticed.
