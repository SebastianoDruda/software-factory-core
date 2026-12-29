# Run the checks: Mimic tries what is still open on a card

An opened card in Review with lines not tried or partly tried now has **Run the checks**, with Mimic's face. Mimic tries only those lines, on the computer where you press it. Nothing is built or merged. For #1318: once this is merged and your Mac has the new Kobble, open the card on the Mac and press the button.

![The button in the review box, with "Needs a Mac" for one line](issue-1362-button.png)

While it runs, Merge and Ask for a change wait:

![Mimic trying three lines, with Stop](issue-1362-running.png)

Each line tried gets its result, and says where it was seen:

![A tried line with Run this check, and a line only a person can try](issue-1362-lines.png)

After pressing **Works** on your own line:

![The page says the owner tried it](issue-1362-owner.png)

Another computer sees who is trying it:

![The card as another computer shows it](issue-1362-other-computer.png)

On a phone:

![The button at phone width](issue-1362-phone.png)
![Mimic trying, at phone width](issue-1362-phone-running.png)

I tried it in the demo with the real AI, on a made-up card (#921) with real code, on this Linux computer.

- [x] One press has Mimic try only the open lines; other lines keep their result and words
  Three open lines were tried: one came back **Partly tried**, one **Failed** (it contradicted the card), one stayed open with steps for a person. The card stayed in Review, nothing was built or merged, and Mimic said **Needs you**.
- [x] Pressing twice starts one run, and **Works** pressed twice writes one result
- [x] **Stop** ends the run, also right after the press
  This was slow at first: a Stop pressed before Mimic's session was up was lost, and the whole turn ran on. Fixed: it now ended in 10 seconds. The same fix covers the builder's **Pause**, which shares this code.
- [x] A line only you can try has **Works** and **Doesn't work**
  **Works** seen. **Doesn't work** making the card **Broken** is covered by a test.
- [x] A line that needs a Mac is not run here, and the box says "Needs a Mac"
- [x] It is still running after the page is loaded again
- [x] Computer and phone width; German and Italian
  The card, the lines and the buttons read correctly. The running line was seen in English only.
- [~] Sprocket has the same button, asking first
  I wrote "Run the checks on card 921 please" and Sprocket started it at once, without asking back. It seems to have taken my request as the yes. If you want it to ask every time, say so.
- [~] Merge meanwhile, all places taken, a restart in the middle, a newer commit, a card from before this
  The buttons were seen switched off while it ran. The rest is covered by tests, not pressed by hand.
- [~] Two factories on one board
  A test covers it, and the build looked at it with a hand-written status. Two Kobbles were not run side by side.
- [ ] On a Mac
  This computer runs Linux, so "on this Mac" was not seen on screen.

Also fixed while trying: the status comment a run leaves on the card said "Building on …", though nothing is built. It now says "Mimic's checks on …".

Two limits: the pull request's description keeps the page from the build (the new page is on the card), and pictures from such a run are not kept.

The demo now has the made-up card #921. Bolt stayed switched off there.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
