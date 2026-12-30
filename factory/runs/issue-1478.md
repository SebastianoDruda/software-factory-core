# Fix now says that a held card waits in Backlog

Press **Fix** on a signal that only Kobble can fix. The message now says that the card waits in Backlog and why, not that it "is in the factory's To do". The other messages are unchanged.

![A real press in Italian: "#925 waits in Backlog: only Kobble can fix it"](issue-1478-it.png)

![The German message on a phone (the server's answer was stood in for this picture)](issue-1478-de-phone.png)

- [x] A held card's Fix says Backlog and why
  In the demo, with the real AI, I added two Kobble problems. Sieve and Doodle made a planned ticket of each. Then I opened each signal at its own address and pressed Fix.
  The second press answered that the card was held, and showed "#925 resta nel Backlog: può risolverla solo Kobble".
  The first was a double press. The button locked while sending and one card went. Its message was gone or not yet there when I looked.
- [x] The card is not in To do
  On the Factory page both cards (#924, #925) stood under Stuck as Kobble's turn. To do held only #48 and #49.
- [x] An ordinary card still says To do
  A real Fix in German, at phone width: "#922 ist im Zu erledigen der Fabrik".
- [x] The new message in Italian and German
  Italian was a real press. German was seen with a stood-in answer from the server. Both fit on screen.

**Not in this fix:** on the Signals list, a ticket's **Let Bolt fix it** probably still says "Bolt has it now" for a held card. It has its own card, #1542 (read in the code, not tried).

What I made in the demo project: signals S-0012 and S-0013 with cards #924 and #925, and one Fix on an older ticket (#922, now in To do). The language is back to "As the browser".

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
