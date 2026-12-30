# A double press on Start over leaves Sprocket's window open

Pressing Start over twice quickly now starts the chat over once, and the window stays open. Before, the first press made the window shorter, the second landed on the dimmed page, and the window closed. Build made that happen in the running page before fixing it.

The fix: a press on the dimmed page does nothing within half a second of a press in the window. A slower press still closes it.

**Before the fix**, at phone size: the window with Start over, then what two quick presses left.

![Before: the window with Start over](issue-1519-before-open.png)
![Before the fix: after two quick presses, the window is gone](issue-1519-before-after.png)

**Now**, after a real answer had made the window tall (the biggest jump there is):

![A long talk, with Start over at the top](issue-1519-long.png)
![After two quick presses, the window shows its opening](issue-1519-after.png)

- [x] Two quick presses on Start over leave the window open

  Tried in the built page: at phone size with mouse and with emulated touch (also three taps), with a short and a long talk, and at desktop width. Not on a real phone.

  To try it: open "Ask anything", then press "Start over" twice quickly.
- [x] A slower press on the page still closes the window

  Also after Start over pressed from the keyboard.
- [x] The new test passes, and so does the rest of its file

  Build reports that it fails without the fix; I did not repeat that.
- [ ] A double press in the wide plan window

  Not tried. It only shrinks under your finger when a Doodle plan is handed off, which needs a real planning run. It is the same window frame as the chat. The plan also speaks of a "size button" there; there is none.

One side effect: a deliberate press on the page within half a second of a press in the window is now ignored.

The chat window's design page has the new rule.

The one question to Sprocket used the real AI in the demo project.

<!-- software-factory:try-it %7B%22open%22%3A%22%2F%22%2C%22setUp%22%3A%22%22%7D -->
