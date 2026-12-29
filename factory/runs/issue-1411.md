# The idea box is straight, and Mimic notices crooked things

On Planning, Doodle, the words and the buttons now sit on one middle line. The question is no longer cut off when the window gets narrower (this was #1381). Mimic is now asked whether a changed screen looks right, in every product.

Before:

![The idea box before: the buttons sit lower than the words](issue-1411-before.png)

After:

![The idea box after: all on one line](issue-1411-after.png)

- [x] Doodle, the words and the buttons share one middle line

  Measured in the built page, empty and with one line, at 1280 px: the words and all three buttons are 0 px apart.

  I changed one thing while trying it. Doodle's square was centred, but the drawing sits low inside it, so Doodle still looked about 3 px below the words. I lifted Doodle by 3 px.

  At phone width (390 px), with a short word:

  ![One line at phone width](issue-1411-after-phone-one.png)

  At that width the empty question takes two lines. The buttons then sit beside the second line, as agreed for longer text.

- [x] With several lines or pictures, the buttons stay at the bottom and nothing is cut off

  Tried with 4 and 15 lines and with up to four pictures, down to 320 px.

  ![Four lines of text](issue-1411-after-four-lines.png)

  ![Pictures added](issue-1411-after-picture.png)

- [x] The whole question can be read after the window gets narrower

  Loaded wide, then narrowed to 500, 390 and 320 px and widened again: the field grew and shrank with it each time.

  Before (cut off):

  ![Narrowed, before](issue-1411-before-narrow.png)

  After:

  ![Narrowed, after](issue-1411-after-narrow.png)

- [x] The other chat boxes look as before

  I looked at the chat in an exploration and at Sprocket's, wide and narrow. The setup coach's box was not opened; it uses the same parts.

  ![The chat box in an exploration](issue-1411-other-box.png)

- [x] Mimic notices the crooked box by itself: 3 of 3 in the last round, but not with the guide as planned

  These are Build's runs. I read their records and did not run them again, to spare your Claude usage.

  The real `claude`, with Mimic's real first message, got the old crooked box as a made-up card about adding pictures. The card said nothing about looks.

  | Where the new question stood | Runs that noticed the low buttons |
  | --- | --- |
  | In the page about screens, as planned | 0 of 3 (none opened the page) |
  | The same, plus a line on Mimic's main page sending it there | 1 of 3 (the one that noticed had not opened the page) |
  | On Mimic's main page itself | **3 of 3** |

  So the paragraph is on Mimic's main page (`try-it/SKILL.md`), not in `screens.md` as the plan said.

  What this does not show: it is one box, and the paragraph was moved after it failed on that same box. It does not prove that Mimic catches every crooked thing. If one slips through again, that is the time to think about measuring.

  The runs differed from a real Mimic step: the factory's `note` and `done` tools were not connected, and the copies had the old design page for fields.

**Also changed**

- The design page for fields says that things in one row share one middle line.
- A test fails if the field is no longer measured again when its width changes. There is no test for the alignment itself, as agreed.
- A lesson for people working on Kobble: what a kobold's step must always do belongs on its main page.
- A company has nothing to do when it upgrades.

**Noticed beside this card:** a picture added before sending an idea a second time can be lost. It is filed as #1460.

**Good to know**

- Not looked at in Firefox, Safari or on a real phone.
- The trial runs left a few test ideas in this copy's demo project.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fplanning%22%2C%22setUp%22%3A%22%22%7D -->
