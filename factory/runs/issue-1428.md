## The Add popup's button now stays inside on a very narrow phone

The button at the bottom of "Add something for Sieve to read" has shorter words, so it no longer sticks out at 320 px:

| Language | Before | Now |
| --- | --- | --- |
| German | Hinzufügen und von Sieve lesen lassen | Sieve lesen lassen |
| English | Add and let Sieve read | Let Sieve read |
| Italian | Aggiungi e lascia leggere a Sieve | Fai leggere Sieve |

The popup's title already says "add", and the plus icon stays. The button's look and what it does are unchanged.

Before, German, 320 px (the button starts past the screen's left edge; picture from Build):

![Before: the German button sticks out on the left](issue-1428-before.png)

Now:

![Now: the German button is inside the popup](issue-1428-de-320.png)

- [x] German at 320 px: the button stays inside the popup

  Empty, with pasted text, with a file, while sending and after a failed send. It is 156 px wide in a 288 px popup, 176 px with the spinner.

  ![While sending, with the spinner](issue-1428-sending.png)

- [x] English and Italian at 320 px: inside too, in the same states

  ![English at 320 px](issue-1428-en-320.png)

  ![Italian at 320 px](issue-1428-it-320.png)

- [x] German at 390 px and on a computer (1280 px): inside, at the bottom right as before
- [x] A double press while sending sends only once

The fault itself was seen before the fix by Build, not again by me.

**Tried in the demo project:** for sending, the request was held back and answered with a made-up error. My first script missed it, so one tiny test file (a long file name, content "a") was really added. Sieve read it and found nothing. It used a little of the owner's Claude allowance and exists only in this copy's demo project.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
