## A second press on Take back no longer says it failed

A double click on **Take back** or **Put back** on Signals now does it once, and no message shows. The button spins until the list on the page is up to date.

![With Bolt: Take back spinning after a double click](issue-1455-withbolt-busy.png)

![Passed on and finished: the buttons are now grey, not blue links](issue-1455-list-1280.png)

![On a phone: Put back spinning](issue-1455-busy-phone.png)

Tried in the running product with made-up finished tickets that I added to this copy's demo project. The server, the board and the moves between columns were real. To make a slow connection, I held the list back for a few seconds in the browser.

- [x] Take back under **With Bolt**, the card's case

  A double click and two more presses while the list was slow sent one request. No message.

- [x] Take back and Put back under **Passed on and finished**

  Double click: one request each, no message. Take back moved the card to the Backlog.

- [x] Put back on a signal Sieve put away

  One request, no message.

- [x] Take back on an opened ticket

  Build had not pressed this one. Double click with a slow list: one request, spinner, no message.

- [x] On a phone width, and with the keyboard

  Enter pressed twice on Put back sent one request. Nothing scrolls sideways.

- [x] A refusal still shows

  For a card already being worked on, the message "#49 is being worked on already" appears and the button can be pressed again.

**The problem itself:** I did not undo the fix to make it happen again. Build made it happen first, in the running page: two requests (the second refused) and "There is nothing to take back."

**Already noted elsewhere:** with two tickets under With Bolt, the next one moves up under the pointer, so a late second click can take that one back too. That is card #1501.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
