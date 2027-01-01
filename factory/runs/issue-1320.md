## A refused question now stays in the box

When a send is refused, what you wrote and attached stays where it was, with the line saying why. It leaves the box only once Kobble has accepted it, and pressing Enter twice sends once.

![A refused question and its picture stay in Sprocket's box](issue-1320-refused.png)

![After the browser was let in, Enter sent it once and Sprocket got it](issue-1320-arrived.png)

The setup coach's box and "In your own words" on the Signals page do the same.

![The setup coach's box keeps a refused answer](issue-1320-coach.png)

The "Why not?" dialog stays open until your reason is accepted.

![The Why not dialog keeps the reason, with the line saying why](issue-1320-reason.png)

![A refused question at phone width](issue-1320-phone.png)

**One thing I found and fixed:** in that dialog, pressing **OK** on the message closed the dialog and threw the reason away. Now OK only closes the message. So that it can be pressed, these pop-up messages can now be pressed while any dialog is open.

- [x] Sprocket's window: a refused question and picture stay, also a picture alone
      Pressing Enter twice sends once, and Send is dimmed while it is on its way. Words added meanwhile stay in the box. A real question was accepted and emptied the box (your Claude usage).
- [x] Once the browser is let in, the page does not reload away a waiting picture
- [x] Setup coach's box keeps a refused answer, and empties once it is accepted
      The demo project is already set up, so the test browser was told it was still being set up.
- [x] "In your own words" under a signal's question keeps a refused answer
      The demo had no such question waiting, so one was added in the test browser.
- [x] "Why not?" keeps a refused reason, also after pressing OK on the message
      Checked on the built page. A click outside the dialog still closes it. Dropping a plan uses the same dialog.
- [x] Phone width: the words stay and the line shows

A browser that is not let in was imitated by refusing the requests in the test browser, because the demo lets every page press.

**Still as before:** the kept words last only while Sprocket's window is open. Close it (Escape or the cross) and they are gone, like any half-typed question today. That is now card #1417.

Left alone: tapped example questions and card buttons for Sprocket can still fail without a line. Nothing typed is lost there.

This card is a bug.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fhome%22%2C%22setUp%22%3A%22%22%7D -->
