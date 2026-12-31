# A screenshot that saved nothing now says so

Before, an agent whose screenshot failed got only the browser's reason, and opening the picture said "File does not exist". Now both answers say that no picture was saved, so the agent stops looking for it. This holds for every kobold's browser. Where pictures go and what they are called is unchanged.

This is what a real agent got back, asking for a part that is not on the page and opening the picture in the same go:

> **Screenshot:** No picture was saved at …/part.png: don't open it.
> Error: "#no-such-part" does not match any elements.
>
> **Opening it:** No picture was saved at …/part.png: the screenshot failed. Take it again.

**Why the last fix (#1118) did not hold:** it cured opening a picture too early. A picture that never came was caught only when an older one lay at the same path. The clear words also reached only Bolt's and Mimic's browser, not Sieve's try-outs.

- [x] A real agent in a try-out reads that no picture was saved, and makes no extra call

  I ran the try-out's own code with a real Claude agent (Sonnet) against this copy's page, not from a signal in the app. It made 5 calls: open the page, the failed pair, then a whole-page screenshot and opening it. The second picture opened.

- [x] A real agent with a feature check's browser reads the same

  A real Claude agent (Sonnet), asked for the failed pair in one go with the browser set as a feature check sets it, against this copy's page. It read both answers, did not retake the same missing part, and then took and opened a whole-page screenshot. A check card itself was not started.

- [x] It holds up in a try-out's and a feature check's browser

  Real browser, both settings. Each of these said no picture was saved and refused to open it: a missing part (full or short path), a path outside the folder, a wrong picture type, a failure beside a successful shot. A failed retake over an older picture was refused too, and a later good one opened.

  None of these was wrongly reported: spaces and umlauts in the name, a whole page into a new folder, JPEG, a name without an ending.

- [~] The test personas' browser also says so, and waits before a picture is opened

  I put the recorder in front of the browser as a persona run does: a failed screenshot was reported and refused, a good one opened. I did not start a persona run.

- [ ] It works the same with Codex

  Not tried. Codex goes through the same waiting step.

**Not certain:** whether this explains the two missing pictures in the feature check that started the card. Nobody has read that check's session, so we don't know their screenshots had failed. What is confirmed is the case Sieve reproduced. If a picture goes missing after a screenshot that *succeeded*, the cause is a different one.

Not covered: a picture an agent takes with a script of its own. A company has nothing to do.

I corrected one sentence in the documentation: in Bolt's and Mimic's browser, a failed screenshot without a name also says the path it would have had.
