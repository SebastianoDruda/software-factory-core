## A refused question now stays in the box

When a send is refused, what you wrote and attached stays where it was, with the line saying why. It leaves the box only once Kobble has accepted it, and pressing Enter twice sends once.

![A refused question and its picture stay in Sprocket's box](issue-1320-refused.png)

![After the browser was let in, Enter sent it once and Sprocket got it](issue-1320-arrived.png)

The same now holds for the setup coach's box and for "In your own words" on the Signals page. The dialog "Why not?" stays open until your reason is accepted.

![The Why not dialog keeps the reason after a refusal](issue-1320-reason.png)

![A refused question at phone width](issue-1320-phone.png)

The cause was as planned: the boxes emptied before Kobble answered. "In your own words" did have the same fault. A waiting picture now also stops the page reloading by itself when the browser is let in.

- [x] Sprocket's window: a refused question and picture stay, also a picture alone after the browser is let in
- [x] Once let in, Enter twice sent it once and the box emptied (one real answer from Sprocket, on your Claude usage)
- [x] Signals, "Why not?": a refused reason stays, and is accepted on the next try (this dismissed one made-up ticket in the demo project)
- [x] Phone width: the words stay and the line shows
- [~] Setup coach's box keeps a refused answer
      Covered by a test that mounts the box; not tried in the app, as the demo project is already set up.
- [~] "In your own words" under a signal's question, and dropping a plan
      They use the same box as "Why not?"; the box has its own test.

A browser that is not let in was imitated by refusing the requests in the test browser.

Left alone: tapped example questions and card buttons for Sprocket can still fail without a line. Nothing typed is lost there; it has its own card.
