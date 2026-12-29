# A refused send to Sprocket now says why

If Kobble turns down something sent to Sprocket, a red line now says why. Before, nothing happened.

Before, after tapping “What is a persona?”:

![Before: tapped, refused, no line](issue-1415-before.png)

Now, the same moment:

![After: the line under the example questions](issue-1415-computer-example.png)

A persona card on a phone:

![A persona card on a phone](issue-1415-phone-add.png)

While a plan with Doodle fills the window there's no line, so it pops up as a short message:

![While a plan with Doodle fills the window](issue-1415-plan-popup.png)

## What I tried
Sends were refused by the real server (I left the page's key off them). Where a button only appears in some states, I made up what the page was shown. The button, the send and the refusal were real.

- [x] Example question: the line shows, also after a double tap
- [x] “New persona” with Sprocket closed, computer and phone width: it opens with the line
      “New persona” is on the Testing page, where the personas are now.
- [x] A persona card's “Add”: the line shows
      The persona card was made up.
- [x] Stop, while Sprocket answers: the line shows
      Sprocket was really answering (the real AI).
- [x] “Try again”, under a failed answer and on a failed hand-off: the line shows
      Both failures were made up.
- [x] “Start over”: the line shows
- [x] Closing a finished plan: the reason pops up
      The finished plan was made up.
- [x] A typed question stays in the box, and the line goes once it is sent
      Sent again with sending working: the box emptied and the line was gone.
- [x] A test taps a refused question and checks the line shows, then clears at the next send

## Worth knowing
- The line stays if you close Sprocket and open it again. It goes at the next send.
- Doodle's plan missed one place that threw the reason away, closing a finished plan. It is covered too.

This card is a bug.

<!-- software-factory:try-it %7B%22open%22%3A%22%2F%22%2C%22setUp%22%3A%22%22%7D -->
