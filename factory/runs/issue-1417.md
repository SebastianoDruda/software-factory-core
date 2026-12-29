# What you type to Sprocket stays when the window is closed

Type something, close the window and open it again: your words and pictures are still there, with the cursor after them. If a send was refused, the reason is still there too. This works in all three boxes: Sprocket's, Doodle's in that window, and the setup coach's.

![Sprocket's window opened again, with the words and picture still in it](issue-1417-computer.png)
![The same on a phone](issue-1417-phone.png)
![Doodle's box after a refused send, closed and opened again](issue-1417-doodle.png)

**What turned out differently from the plan:** I made the bug happen first: words and picture were gone after Escape, and so was a refused question with its reason. A refused send no longer emptied the box even before this card. Only closing the window lost it.

**Newer work brought in:** main had changed the same files (how Sprocket says why a send was refused, and how the box grows when its width changes). Both are kept. The pictures and the by-hand checks below were made before this; after it, only the automatic checks ran.

- [x] Sprocket: words and picture stay after the cross, ⌘J (Ctrl+J here), a click outside, Escape and changing pages
  - Also at phone size in the computer's browser. No real phone was used.
- [x] Sprocket: a refused question stays, with its reason, after closing and opening
- [x] Doodle's box in the window: the same after "–", Escape, Ctrl+J and a click outside, and it empties once a send is accepted
- [x] The chat beside the canvas still empties on an accepted send and keeps a refused one
- [x] Setup coach's window: words and refusal reason stay. It takes no pictures.
  - The setup screen, and every refused or accepted send above, were faked in the browser, so no AI was asked.
- [x] After bringing in main: tests close and reopen all three boxes, and main's new test for a tapped example question passes
- [x] Lint, types and the near tests

**Good to know**

- Reloading the page still empties the box; nothing is stored.
- If a different exploration takes over the window, what you typed to Doodle about the earlier one is gone. The same happens if you press **Open the canvas**: the words do not move to the chat there.
- Two small additions beyond the plan: the cursor now comes after the kept words (it was in front of them), and the page no longer reloads by itself over words waiting in a closed window.
