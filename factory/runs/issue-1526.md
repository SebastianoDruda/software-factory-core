# After Pause, the card shows Held by itself

An open card now changes on its own once Bolt has stopped. It shows **Held**, with **Resume** and **Back to To do** instead of Pause, and so does the card on the board. No reload is needed.

I tried it on the built page with real Claude, on a card I made in the demo.

Just after pressing Pause (it is still stopping):

![Right after Pause: still Building, the button turns](issue-1526-mimic-pausing.png)

A few seconds later, with nothing reloaded:

![The same card: Held, with Resume and Back to To do, and Held on the board](issue-1526-mimic-after.png)

- [x] The open card shows Held, Resume and Back to To do by itself

  Pressed Pause twice in a hurry: nothing odd happened. Resume appeared after 8 s, and no Pause button was left.

- [x] The card on the board shows Held by itself

  It did, at the same time (see the picture above).

- [x] It also works from the Card tab and at phone width

  I pressed Pause and switched straight to the Card tab. Resume appeared after 5 s.

  ![Phone width, after Pause](issue-1526-mimic-phone.png)

- [x] An open card follows what is done in another window

  Resume, Pause and Back to To do pressed in a second tab showed in the first one without a reload.

- [x] It also works with Bolt switched off

  I switched Bolt off while it was building, then paused. The open card showed Held after about 13 s, once the step under way had ended.

- [~] With no internet, the open card and the board still change
  <!-- software-factory:person -->

  I told the page that the browser is offline, and Pause worked as above. I did not cut this computer's real connection.

  To try it: open a building card in the demo, turn the computer's internet off and press Pause.

- [x] A board reading that changes nothing about the card does not ask GitHub again

  Checked by an automated test, not by hand. The tests for this card pass.

## For the reviewer

- A company has nothing to do.
- In the demo I made cards #921 (now in Review) and #922 (now in Backlog). I moved #49 to Backlog and let Bolt start #48, which now asks a question. Bolt is switched off again.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
