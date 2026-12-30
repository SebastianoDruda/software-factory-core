# Fix now says that a held card waits in Backlog

Press **Fix** on a signal that only Kobble can fix: the message now reads **"#926 waits in Backlog: only Kobble can fix it"**, not "is in the factory's To do". The other two messages ("… is in the factory's To do" and "Added to …") are unchanged.

The server knew the card was held but did not tell the page. It does now.

![The new message on a computer](issue-1478-fix-en.png)

![The new message on a phone](issue-1478-fix-phone.png)

- [x] A held card's Fix says Backlog and why
  In the demo, with the real AI: pasted a problem only Kobble can fix, put it back after Sieve had put it away, and pressed Fix. It said "#926 waits in Backlog: only Kobble can fix it".
  The two pictures were taken afterwards with a stood-in answer from the server, so the signal in them is another one.
- [x] The card is not in To do
  The Factory page showed it under Stuck as "Kobble's to fix"; To do held only #48 and #49.
- [x] A signal with a ticket and one without both answer "held"; an ordinary one does not
  Server and page tests, which failed before the fix. Near checks pass.
- [~] Italian and German
  The words are the planned ones, the same as Sprocket's. Not looked at on screen.

My first try in the demo still showed the old message, because the server had not yet been restarted with the change. That made card #925 in the demo project.

**Not in this fix:** on the Signals list, a ticket's **Let Bolt fix it** probably says "Bolt has it now" for a held card too. It has its own card, #1542 (read in the code, not tried).
