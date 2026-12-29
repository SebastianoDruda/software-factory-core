# A refused send to Sprocket now says why

I made it happen first: with the page's key left off, the real server refused the tap on “What is a persona?” and nothing showed.

![Before: tapped, refused, no line](issue-1415-before.png)

The example questions, card buttons, questions from elsewhere on the page, both “Try again” buttons, Stop, “Start over” and closing a finished plan now keep the reason. The message box shows it in its red line, and the next send clears it. Where no box is on the screen, it pops up as a short message.

![After: the line under the example questions](issue-1415-computer-example.png)

![A persona card on a phone](issue-1415-phone-add.png)

![While a plan with Doodle fills the window](issue-1415-plan-popup.png)

## Tried, with sends refused by the real server
- [x] Example question, computer and phone: the line shows
- [x] “New persona” on the Testing page (where personas are now), computer and phone: the line shows
- [x] A persona card's “Add”, computer and phone: the line shows
      The persona card was put into the conversation by the browser, not proposed by Sprocket.
- [x] Once sending works again, the line is gone
      The example question went to the real AI, which started answering. The persona card's “Add” was accepted by a stand-in.
- [x] With a plan filling the window, the reason pops up
      The plan was opened by a stand-in.
- [ ] Stop, the two “Try again” buttons and closing a finished plan, in the browser
      They use the same send; not tapped one by one.
- [x] A test refuses a tapped question and checks the reason is shown, then cleared by the next send

## Differs from Doodle's plan
One more place threw the reason away, closing a finished plan; it uses the same send now.
