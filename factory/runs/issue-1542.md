# A held card now says it waits in Backlog

**What is different:** you give a ticket to Bolt that only Kobble can fix. Signals used to say Bolt has it. It now says the card waits in Backlog and why, and opened it says where to find it. **Take back** stays.

![The row, folded](issue-1542-row.png)
![The row, opened](issue-1542-row-open.png)
![The same card under Stuck on the Factory page, as Kobble's to fix](issue-1542-factory-stuck.png)
![The same row, still open, after Let it try again](issue-1542-after-retry.png)
![On a phone](issue-1542-phone.png)

I tried it in the demo project with the real AI, on a board kept on this computer. Bolt stayed switched off.

- [x] A held ticket's row says Backlog and why, folded and opened, without a reload

  Also after a double press on **Let Bolt fix it**: one card was made.

- [x] The same card is under **Stuck** on the Factory page
- [x] After **Let it try again**, the still-open row changes to "With Bolt" by itself
- [x] An ordinary ticket given to Bolt reads "With Bolt", as before
- [x] **Passed on and finished** says why a held card waits, also after a reload

  A held card closed with **Close card** then reads "Card #927 in Done".

- [x] Phone width, English, Italian and German: the held words are not cut off
- [~] A held bug that went to Bolt by itself is left out of **With Bolt**

  I switched **Fix clear bugs** on. Doodle saw the fix belongs to another project and left the ticket under **Planned, waiting for you**, so nothing went by itself. A test covers the list.

- [ ] **Let Bolt fix all** with a held ticket

  Not tried: no group on the list offered it. It saves tickets the same way.

**Good to know**
- Tickets held before this change were saved without the new `held` field, so they still read as an ordinary card. There is nothing to do by hand.
- If you close a held card while Signals is still open, its row says "With Bolt" until you reload. Rows for closed cards already stayed like that before.
- **Take back** leaves the card under Stuck. That is filed separately as #1558.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
