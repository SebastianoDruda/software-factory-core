# A screenshot that saved nothing now says so

When a screenshot fails, its answer now starts with "No picture was saved …", followed by the browser's own reason. Opening that picture is refused with "No picture was saved at …: the screenshot failed. Take it again." This holds for every kobold's browser. Where pictures are saved and what they are called is unchanged.

**Why the last fix (#1118) did not hold:** it cured opening a picture too early. A picture that never comes was only caught when an older one lay at the same path; with none there, opening it gave "File does not exist". The clear words also reached only Bolt's and Mimic's browser, not Sieve's try-outs.

The test personas' browser now waits for a picture before opening it, like the others.

- [x] A real agent (Claude Code, Haiku), set up as for a try-out: asked for a missing part and its picture in one go, it read "No picture was saved" in both answers and made no extra call. A screenshot that worked, asked for together with opening it, opened.
- [x] The same with the feature check's browser settings.
  - Both ran through Kobble's own browser and hook code against this copy's page, not by starting a try-out or check card.
- [x] With the real browser: named, unnamed and outside-the-folder failures say no picture was saved; pictures saved with a short name, without a file ending or as JPEG are not wrongly reported.
- [x] Lint, types, format and the three browser test files.
- [ ] Codex: not tried. It uses the same waiting step.
- [ ] A persona test run: not tried. Only the passing-on of the wait changed there.

**Not certain:** the two missing pictures in the feature check that started this card. I did not read that check's session, and the card does not say their screenshots had failed. What is confirmed is the case Sieve reproduced. If a picture goes missing again after a screenshot that *succeeded*, the cause is a different one.

Not covered: a picture an agent takes with a script of its own. A company has nothing to do.
