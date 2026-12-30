# A double press on Start over leaves Sprocket's window open

The bug is real. It happened twice in the running page at 390 px, before any change. The first press made the window shorter (380 → 333 px), and the second landed on the dimmed page, which closed it.

Now a press on the dimmed page does nothing if it comes within half a second of a press in the window. A slower press still closes it. This is Doodle's plan as written.

![Before: the window with Start over](issue-1519-before-open.png)
![Before the fix: after two quick presses, the window is gone](issue-1519-before-after.png)
![After the fix: after two quick presses, the window shows its opening](issue-1519-after.png)

- [x] Two quick presses on Start over leave the window open, at phone size
  Tried in the running page with the mouse and with emulated touch, not on a real phone.
- [x] A slower press on the page still closes the window
- [x] A new test fails without the fix and passes with it; the near checks pass
- [ ] A double press in the wide plan window
  The plan speaks of a "size button" there, and there is none: the wide window's only shrink button is "Keep it in the bar", after which the page is not dimmed. I opened the wide window but did not make it shrink by itself (that happens when a plan is handed off). It uses the same window frame as the chat.

The design page for the chat window has the new rule.

One side effect: a deliberate press on the page within half a second of a press in the window is now ignored.
