# On a phone, the top of Sprocket's window reads in full

"Start over" stays on one line, and "your support kobold" is no longer cut off. Where there isn't room, it moves under the name. On a computer the window looks as before. When Doodle plans a change in the window, its top now wraps too instead of being cut off.

Before and after, on a 390 px phone:

![Before: Start over in two lines, the role cut off](issue-1470-before.png)
![After: Start over on one line, the role in full](issue-1470-en-390.png)

I tried the built page. For German and Italian I answered the page's language setting with a stand-in, so nothing was saved.

- [x] On a phone (390 px), "Start over" is on one line and all words read in full, in English, German and Italian

    Also at 360 px. In German and Italian the role takes two lines at 360 px.

- [x] The same on a very small phone (320 px), and Close stays inside the window

    The role takes two lines in English and Italian, three in German. It is all readable:

    ![German at 320 px](issue-1470-de-320.png)

- [x] On a computer (1280 px), name and role stay on one line

    ![Computer](issue-1470-en-1280.png)

- [x] "Start over" and Close still work

    One press on "Start over" goes back to "How can I help?", where there is no "Start over". Close brings back "Ask anything".

    A quick double press closes the whole window, because the window gets shorter and the second press lands above it. From the code, this is not caused by this change. It is now card #1519.

- [x] Doodle's plan in the window: both lines in full, at 320, 390 and 1280 px in three languages

    I opened the window on an existing exploration with a stand-in for "Sprocket handed this to Doodle", so no AI ran.

    ![Doodle in the window, German at 320 px](issue-1470-doodle-de-320.png)

- [~] The window while Kobble is being set up

    It uses the same top without "Start over", which I saw reading correctly on a phone in the normal window. I did not open the setup itself.

Left alone, as planned: the closed bars at the bottom. Doodle's extra-wide window on a phone is card #1511. A lint run that failed without saying why during Build is card #1514.

<!-- software-factory:try-it %7B%22open%22%3A%22%2F%22%2C%22setUp%22%3A%22%22%7D -->
