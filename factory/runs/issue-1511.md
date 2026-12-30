# #1511 Sprocket's wide window on a phone

On a phone, the plan in Sprocket's window now uses the screen's width: 358 px of 390, where it was 134 px. Under 1024 px the plan fills the window and the chat is hidden behind it. From 1024 px they stand side by side as before.

Before:

![the window 134 px wide on a phone](issue-1511-before-390.png)

After:

![the plan across a phone's screen](issue-1511-after-390.png)

- [x] At 390 px the window is 358 px wide, and "Edit", "Send it to be built" and "Keep it in the bar" are inside it
      Tried by asking Sprocket to plan a change with Doodle, then tapping "Check and hand off" (also pressed twice). At 320 px it fits too.
- [x] At 820 px the plan fills the window; at 1024 and 1280 px chat and plan are side by side as before
      564 px at 820. 768 and 940 px wide at 1024 and 1280, the plan 380 px.

![chat and plan side by side at 1024 px](issue-1511-after-1024.png)

- [x] A long title, in German and Italian: nothing wider than the window

![a very long German word breaks onto a second line](issue-1511-long-de.png)

- [x] Words typed in the chat are still there after opening the plan and coming back
- [x] "Send it to be built" brings the chat back, also when it fails, and the reason can be read
      Sent for real once, pressed twice: one request, and the chat said the card was #921. The failure was a refusal made up by the browser, not by the server.

![the chat with the reason and the typed words](issue-1511-failed-390.png)

- [x] While Doodle has drawn nothing, the window's top stays readable on a phone in German
      I fixed this while trying: "Open the canvas" squeezed the names into one word per line. On a phone it is now just its arrow.

![the arrow alone beside the names](issue-1511-german-header.png)

- [ ] On a real phone
  <!-- software-factory:person -->
      1. Open Kobble on your phone and ask Sprocket to plan a small change with Doodle.
      2. Tap "Check and hand off": the plan should fill the screen's width, with its buttons in reach.
      3. Keep it in the bar, open it again and type in the chat with the keyboard up.

**Good to know**

- On a phone held sideways (844 × 390) the plan and its buttons fit, but only a few lines of the plan show at a time. The window's height is as it was.
- Unlike the plan said, "Ask the Expert" needed nothing: the plan in Sprocket's window has no such button.

**About the check**

- The AI answered for real, in the demo project only: a few talks with Sprocket and Doodle, new ideas in Planning, and one demo card, #921. Build also sent one by mistake.
- The copy has no `.env` files for the dashboard and server, and none was needed. The team could add example files.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fplanning%22%2C%22setUp%22%3A%22%22%7D -->
