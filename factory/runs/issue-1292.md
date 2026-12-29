# A card in Review now says what works, what failed and what nobody looked at

Every line of Mimic's page has one of four results: **Works**, **Failed**, **Partly tried** or **Not tried**. The card counts the ones that don't work by result, and lists them with the failed ones first.

![The board: Needs you, 1 failed, 1 partly tried, 1 not tried](issue-1292-board.png)

At phone width the counts go to a second line:

![The same card on a phone](issue-1292-phone.png)

The panel shows the lines in four groups. Cards from before show only **Works** and **Not tried**.

![The panel's Card tab with the four groups](issue-1292-panel.png)

- [x] A page with a line of each result shows four groups in order and the right counts, at computer and phone width

  Seen on the demo board (#901), also in German and Italian. #899 in Done shows its counts too.

- [x] A page written before this change looks as before, with Works and Not tried

  The demo board's older notes showed "1 not tried" before I reseeded it, and a test reads an old note.

- [x] A card whose lines all work shows no other result

  #902 shows only **Works**.

- [x] The real Mimic marks a broken thing as Failed and a half-visible one as Partly tried

  One session on Sonnet, on a made-up shop with the new guide: the wrong total came out as `[!]`, the order mail as `[~]`, and it ended with **Broken**. It ran outside the build line, without a browser.

- [~] On the pull request on GitHub, a failed line can be told from one not tried

  A test shows that the text sent to GitHub starts such lines with **Failed:** or **Partly tried:**. I did not see it on GitHub itself.

- [ ] The Home block for Testing, with a failed line in it

  It isn't on the demo's Home. Add it with **Arrange**.

**Decided along the way**

- The Home block was called "Not tried yet" and would have listed failed lines under that name. It is now "Merged, not all seen working", and each line has its result's icon.
- A computer still on the older Kobble reads new cards as before: whatever doesn't work shows there as not tried.
- The demo board now has cards with all four results.

**For a company:** nothing to do.
