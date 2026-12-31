# A screenshot that saved nothing now says so

Before, an agent whose screenshot failed got only the browser's reason, and opening the picture said "File does not exist". Now both answers say that no picture was saved, so the agent stops looking for it. This holds for every kobold's browser. Where pictures go and what they are called is unchanged.

This is what a real agent got back, asking for a part that is not on the page and opening the picture in the same go:

> **Screenshot:** No picture was saved at …/part.png: don't open it.
> Error: "#no-such-part" does not match any elements.
>
> **Opening it:** No picture was saved at …/part.png: the screenshot failed. Take it again.

**Why the last fix (#1118) did not hold:** it cured opening a picture too early. A picture that never came was caught only when an older one lay at the same path. The clear words also reached only Bolt's and Mimic's browser, not Sieve's try-outs.

- [x] A real agent in a try-out reads that no picture was saved, and makes no extra call

  A real Claude agent (Sonnet) with the browser set as a try-out sets it, against this copy's page. It read both answers, did not go looking for the picture, and then took and opened a good one. I did not start a try-out from a signal in the app.

- [x] A real agent with a feature check's browser reads the same

  The same, with the browser set as a feature check sets it. A check card itself was not started.

- [x] A good picture is never reported as unsaved

  This was the main risk, because the check now runs for browsers that name no pictures. In the try-out's, Doodle's and the personas' browser settings, no working screenshot was reported as unsaved: a short name, a name in new subfolders, no name, a JPEG without an ending. In the try-out's and personas' settings a full path with a space and an umlaut too. Each failed one was reported, and refused when opened by name.

- [~] The test personas' browser also says so, and waits before a picture is opened

  A real Claude agent with the personas' browser and their recorder read both answers, did not retake, and then took and opened a good picture. I did not start a whole persona run.

- [x] It works the same with Codex

  A real Codex agent (gpt-6.2-sol) got the same answers: the screenshot said no picture was saved, opening it was blocked with the same reason, and the good picture opened. Codex was slow to start here (about six minutes), and two earlier tries of mine ran into my own time limit; the third finished.

**Not certain:** whether this explains the two missing pictures in the feature check that started the card. Nobody has read that check's session, so we don't know their screenshots had failed. What is confirmed is the case Sieve reproduced. If a picture goes missing after a screenshot that *succeeded*, the cause is a different one.

Not covered: a picture an agent takes with a script of its own. A company has nothing to do.
