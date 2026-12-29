# Run the checks: Mimic tries what is still open on a card

An opened card in Review with lines not tried or partly tried now has **Run the checks**, with Mimic's face. Mimic tries only those lines, on the computer where you press it. Nothing is built or merged. For #1318: open it on the Mac and press the button, once this is merged and that Mac has the new Kobble.

![The button in the review box](issue-1362-button.png)

While it runs, Merge and Ask for a change wait:

![Mimic trying two lines, with Stop](issue-1362-running.png)

A line only you can try keeps short steps, with **Works** and **Doesn't work**:

![A line with a result, and one with steps for a person](issue-1362-lines.png)

![After pressing Works: the page says the owner tried it](issue-1362-owner.png)

Another computer sees who is trying it:

![The card as another computer shows it](issue-1362-other-computer.png)

On a phone:

![The button at phone width](issue-1362-phone.png)
![Mimic trying, at phone width](issue-1362-phone-running.png)

- [x] Mimic tries only the open lines; lines already tried keep their result and words
  Tried in the demo with the real AI, on this Linux computer: one line came back **Partly tried** with what Mimic saw, the other stayed open with steps for a person. Nothing was built or merged.
- [x] **Works** on a line only you can do marks it as tried by you
  Tried in the demo. **Doesn't work** making the card **Broken** is covered by a test.
- [x] Stop, a restart, pressing twice, Merge meanwhile, all places taken, a newer commit, a line for another kind of computer, a card from before this
  Covered by tests. Not pressed by hand.
- [~] Two factories on one board
  A test covers that the other one is told. In the demo I wrote the other computer's status by hand to see what it shows; two Kobbles were not run side by side.
- [x] Computer and phone width
- [ ] On a Mac
  This computer runs Linux, so "on this Mac" and "Needs a Mac" were not seen on screen.
- [ ] Sprocket's **Run the checks** button, and the page in Italian and German
  Built, not looked at.

Two limits: the pull request's description keeps the page from the build (the new page is on the card), and pictures from such a run are not kept.

The demo now has a made-up card #925, used for the trial. Bolt stayed switched off there.
