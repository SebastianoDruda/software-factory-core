# What you type to Sprocket stays when the window is closed

Type something, close the window and open it again: your words and pictures are still there, with the cursor after them. A refused send stays too, with why. This works in all three boxes: Sprocket's, Doodle's in that window, and the setup coach's.

![Sprocket's window closed with Escape and opened again: words and picture are still there](issue-1417-computer.png)
![The same at phone width](issue-1417-phone.png)
![Doodle's box after a send was refused while the window was closed](issue-1417-doodle.png)

**What turned out differently from the plan** (from Build): the bug was made to happen first. A refused send already stayed in the box before this card; only closing the window lost it.

All of this was tried on the finished version, after main was brought in. The refusals were faked in the browser. Sprocket and Doodle were the real AI for one question and one small change.

- [x] Sprocket: words and picture stay after the cross, Ctrl+J, a click outside, Escape and changing pages
  - "Start over" leaves the box as it is, as planned.
  - Phone size was tried in the computer's browser, not on a real phone.
- [x] Sprocket: a refused send stays with its reason, also when the refusal arrives while the window is closed
  - A short message with the reason also pops up in the corner for a few seconds. It lies over the Send button until it goes.
- [x] Sprocket: once a send is accepted, only what was sent is taken out
  - Words added while it was still sending stayed, and a second press did not send twice.
- [x] Doodle's box in the window: the same after "–", Escape, Ctrl+J and a click outside; it keeps a refused send and empties on an accepted one
- [x] The chat beside the canvas still keeps a refused send and empties on an accepted one
- [x] Setup coach: the big first box keeps a refused answer; its window keeps words and reason, and empties on success
  - The setup screen was faked in the browser. The coach's window does not close on a click outside, and takes no pictures.

**Good to know**

- Reloading the page still empties the box; nothing is stored.
- Pressing **Open the canvas** does not carry the words in Doodle's box over to the chat there. Seen here.
- From Build, not tried by me: if another exploration takes over the window, the words for the earlier one are gone, and the page no longer reloads by itself over words waiting in a closed window.
- Beside this card: on a phone, "Start over" breaks into two lines in Sprocket's window. It has its own card, #1470.
- In the demo project this left one Sprocket chat and one new exploration, "Customers can leave a delivery note at checkout".

<!-- software-factory:try-it %7B%22open%22%3A%22%2F%22%2C%22setUp%22%3A%22%22%7D -->
