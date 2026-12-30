# A held card now says it waits in Backlog

**What is different:** when only Kobble can fix a ticket you give to Bolt, Signals no longer says Bolt has it. The row says "Waits in Backlog: only Kobble can fix it", and opened it says where to find the card. **Take back** stays.

![The row, folded](issue-1542-row.png)
![The row, opened](issue-1542-row-open.png)
![On a phone](issue-1542-phone.png)
![The same card under Stuck on the Factory page](issue-1542-factory-stuck.png)
![The same row after Let it try again](issue-1542-after-retry.png)

Tried in the demo project with the real AI (I pasted three notes, which made card #925 and one ordinary bug card):

- [x] The row says Backlog and why, folded and opened, without a reload
- [x] #925 is under Stuck on the Factory page as "Kobble's to fix"
- [x] After **Let it try again**, the still-open row changes to "With Bolt" by itself
- [x] An ordinary ticket given to Bolt reads as before
- [x] Phone width, English, Italian and German: nothing cut off
- [x] Under **Passed on and finished**, the line says why the card waits
  - On a phone this first squeezed the title into a narrow column; fixed and looked at again in the three languages.
- [~] A held bug that went to Bolt by itself is left out of **With Bolt**
  - Covered by a test only; I did not switch **Fix clear bugs** on.
- [ ] **Let Bolt fix all** with a held ticket
  - It saves tickets the same way; not tried by hand.

**The cause** was as planned: "held" was added to the button's answer only after the finished ticket had been saved.

**What turned out differently from the plan**
- A move on the board does not re-read Signals by itself, so the open row stayed on "Waits in Backlog". The page now reads Signals again when a held card moves.
- If the card is later stuck over something else (say, a question to you), the row does not claim that only Kobble can fix it.

**Stored data:** the saved ticket has a new optional field, `held`. Nothing to do by hand. Tickets held before this change carry no `held`, so they still read as "Card #N".

**Found beside it:** **Take back** leaves the card marked stuck, so it shows on both pages. Seen in the demo and filed as #1558.

**Demo project:** card #925 and the "Totla" card are left there; Bolt stayed switched off. The first pasted note was put away by Sieve as not part of the shop, so I used the plain wording from your report.
