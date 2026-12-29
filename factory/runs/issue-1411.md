# The idea box is straight, and Mimic notices crooked things

On Planning, Doodle, the words and the buttons now sit on one middle line. The question is no longer cut off when the window gets narrower (this was #1381). Mimic is now asked whether a changed screen looks right, in every product.

Before:

![The idea box before: the buttons sit lower than the words](issue-1411-before.png)

After:

![The idea box after: all on one line](issue-1411-after.png)

- [x] Doodle, the words and the buttons share one middle line

  Measured in the page, empty and with one line of text, at 1280 px and at 390 px (a short word, so it fits on one line): all the middles are equal (0 px apart). Before, the buttons were 6 px below the words. A real phone was not used, only a narrow window.

  ![One line at phone width](issue-1411-after-phone-one.png)

- [x] With several lines or a picture, the buttons stay at the bottom and nothing is cut off

  They now sit level with the last line.

  ![Four lines of text](issue-1411-after-four-lines.png)

  ![A picture added](issue-1411-after-picture.png)

- [x] The whole question can be read after the window gets narrower

  Before (cut off):

  ![Narrowed, before](issue-1411-before-narrow.png)

  After:

  ![Narrowed, after](issue-1411-after-narrow.png)

- [x] The other chat boxes look as before

  The one-line layout is used only by the idea box. The re-measuring of the field's height now holds for every chat box.

  ![The chat box in an exploration](issue-1411-other-box.png)

- [x] Mimic notices the crooked box by itself: 3 of 3 in the last round, but not with the guide as planned

  The real `claude`, with Mimic's real first message, got the old crooked box as a made-up card about adding pictures. The card said nothing about looks. Three runs per round, each on its own throwaway copy.

  | Where the new question stood | Runs that noticed the low buttons |
  | --- | --- |
  | In the page about screens, as planned | 0 of 3 (none opened the page) |
  | The same, plus a line on Mimic's main page sending it there | 1 of 3 (the one that noticed had not opened the page) |
  | On Mimic's main page itself | **3 of 3** |

  So the paragraph is on Mimic's main page (`try-it/SKILL.md`), not in `screens.md` as the plan said. Each run of the last round also corrected the buttons.

  What this does not show: it is one box, and I moved the paragraph after seeing it fail on that same box. It does not prove that Mimic catches every crooked thing. If one slips through again, that is the time to think about measuring.

  Differences from a real Mimic step: the factory's `note` and `done` tools were not connected, and the copies had the old design page for fields (without the new rule). In the first round a package was also missing in the copies; the runs worked around it, and I fixed it for the later rounds.

**Also changed**

- The design page for fields says that things in one row share one middle line.
- A test fails if the field is no longer measured again when its width changes. There is no test for the alignment itself, as agreed.
- A lesson for people working on Kobble: what a kobold's step must always do belongs on its main page.
- A company has nothing to do when it upgrades.

**Noticed beside this card:** a picture added before sending an idea a second time can be lost. It is filed as #1460.

**Good to know**

- The nine trial runs used your Claude usage. They left a few test ideas in this copy's demo project.
- Not looked at in Firefox or Safari.
