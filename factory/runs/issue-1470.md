# On a phone, the top of Sprocket's window reads in full

"Start over" stays on one line. "your support kobold" is no longer cut off: on a narrow screen it moves under the name. On a computer the window looks as before. Doodle's plan in the window has its own top; its two lines now wrap too instead of being cut off.

Before:

![Sprocket's window on a phone before: Start over in two lines, the role cut off](issue-1470-before.png)

After, at 390 px and on a computer:

![Sprocket's window on a phone after](issue-1470-en-390.png)
![Sprocket's window on a computer after](issue-1470-en-1280.png)

- [x] 390 px in English, German and Italian: "Start over" on one line, all words in full
- [x] 320 px in the same three languages: all words in full, Close stays inside the window
    At 320 px the role takes two lines in English and Italian, and three in German ("dein / Support- / Kobold").
- [x] 1280 px: name and role on one line, as before
- [x] "Start over" and Close still work; before a conversation starts there is no "Start over"
- [x] Doodle's plan in the window, at 390 px and 1280 px in three languages: both lines in full
- [ ] The window while Kobble is being set up
    It uses the same top, but I did not open the setup.
- [x] Lint over everything, and the near checks
    The factory's run reported lint as failed without any message. The same lint passed here on the same code, with no code change for it. My guess is that ESLint was stopped, perhaps for lack of memory; I could not prove it. That the script says nothing then is now card #1514.

![German at 320 px](issue-1470-de-320.png)

No new automatic test: this is about looks, checked in the browser. The Sprocket page in the knowledge base called the button "New conversation"; it now says "Start over".

Left alone, as planned: the closed bars at the bottom. Doodle's extra-wide window is far too narrow on a phone, seen in the code only; that is now card #1511.
