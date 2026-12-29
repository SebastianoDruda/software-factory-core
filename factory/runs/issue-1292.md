# A card in Review now says what works, what failed and what nobody looked at

Every line of Mimic's page has one of four results: **Works**, **Failed**, **Partly tried** or **Not tried**. The card counts the ones that don't work by result and lists them, failed first. I found it does what the card asks. The one thing left to see is how a pull request looks on GitHub itself.

![The board: Needs you, 1 failed, 1 partly tried, 1 not tried](issue-1292-board.png)

At phone width the counts go to a second line:

![The same card on a phone](issue-1292-phone.png)

The panel shows the lines in four groups:

![The panel's Card tab with the four groups](issue-1292-panel.png)

The Home block for Testing was "Not tried yet". It would now list failed lines too, so it is called **Merged, not all seen working**, and each line has its result's icon:

![The Home block with a failed and a partly tried line](issue-1292-home.png)

- [x] A page with a line of each result shows four groups in order and the right counts, at computer and phone width

  Seen on the built demo board (#901), and in Done (#899).

- [x] A page written before this change looks as before, with Works and Not tried

  A test reads an old note; older demo notes showed "1 not tried".

- [x] A card whose lines all work shows no other result

  #902 shows only **Works**.

- [x] The real Mimic marks a broken thing as Failed and a half-visible one as Partly tried

  I gave a fresh Sonnet agent the new guide and a small made-up shop. The wrong total came out as failed, the order mail as partly tried, and it ended with **broken**. It was not run by the factory's build line.

- [ ] On the pull request on GitHub, a failed line can be told from one not tried

  Only partly seen: the text made for GitHub starts such lines with **Failed:** or **Partly tried:**, and leaves examples in code blocks alone. I did not look at it on GitHub. To check, open the pull request of the next card with a failed line.

**Also**

- A computer still on the older Kobble shows whatever doesn't work on a new card as not tried. This page uses only the two old marks, because the Kobble reading it may be that one.
- I corrected one sentence in the demo board's made-up data: a failed line explained itself as never tried.
- For a company: nothing to do.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
