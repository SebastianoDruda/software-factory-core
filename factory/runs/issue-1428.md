## The Add popup's button now stays inside on a very narrow phone

The button at the bottom of "Add something for Sieve to read" has shorter words, so it no longer sticks out at 320 px:

| Language | Before | Now |
| --- | --- | --- |
| German | Hinzufügen und von Sieve lesen lassen | Sieve lesen lassen |
| English | Add and let Sieve read | Let Sieve read |
| Italian | Aggiungi e lascia leggere a Sieve | Fai leggere Sieve |

The popup's title already says "add", and the plus icon stays. The button's look, what it does and the shared button part are unchanged. No new test: only words changed.

Before, German, 320 px (the button starts past the screen's left edge):

![Before: the German button sticks out on the left](issue-1428-before.png)

Now:

![Now: the German button is inside the popup](issue-1428-de-320.png)

- [x] The fault seen first: German at 320 px, the button was 285 px wide and started 6.5 px past the screen's left edge
- [x] German, English and Italian at 320 px: inside the popup when empty, with pasted text, with a short-named file, and while sending with the spinner
- [x] German at 390 px and at 1280 px: inside, at the bottom right
- [x] The checks near the change pass

![English at 320 px](issue-1428-en-320.png)

![Italian at 320 px](issue-1428-it-320.png)

**Tried in the demo project:** while measuring "sending", my first script did not hold the request, so a few one-letter test files (`a.txt`) were really added and the real Sieve started reading them. I pressed Stop. They are only in this copy's demo project, but used a little of the owner's Claude allowance.

The plan expected the button might stick out on the right since #1339; it still stuck out on the left.
