# #1511 Sprocket's wide window on a phone

On a phone, the plan in Sprocket's window now uses the screen's width: 358 px of 390, where it was 134 px. Under 1024 px the plan fills the window and the chat is hidden behind it. From 1024 px they stand side by side as before.

Before:

![the window 134 px wide on a phone](issue-1511-before-390.png)

After:

![the plan across a phone's screen](issue-1511-after-390.png)

At 1024 px:

![chat and plan side by side](issue-1511-after-1024.png)

- [x] At 390 px the window is 358 px wide, and "Edit", "Send it to be built" and "Keep it in the bar" are inside it
- [x] At 820 px the plan fills the window (564 px); at 1024 and 1280 px chat and plan are side by side (768 and 940 px wide, plan 380 px)
- [x] A long title, in German and Italian: nothing wider than the window
      A very long single word pushed the plan past the edge; it now breaks onto a second line.

![long German word, German buttons](issue-1511-long-de.png)

- [x] Words typed in the chat are still there after opening the plan and coming back
- [x] "Send it to be built" brings the chat back, also when it fails, and the reason can be read

![the chat with the reason it was not sent](issue-1511-failed-390.png)

- [ ] On a real phone (tried in a desktop browser at phone widths)

**Turned out differently from the plan**

- "Ask the Expert" needs nothing: the plan in Sprocket's window has no such button.
- I also hid the second "Open the canvas" button in the window's top on phones, when the row below offers the same one. In German it squeezed the names into a narrow column.

**About the check**

- One test covers the return to the chat after sending on a narrow screen.
- The Send that fails was answered by the browser, not by the server.
- One "Send it to be built" reached the demo project by mistake: its idea X-1 is now handed off as demo card #921. Nothing outside the demo changed, but Doodle's real AI may have run for it.
- The copy has no `.env` files for the dashboard and server, and none was needed. The team could add example files.
