# The waiting tool can now wait for a demo card

When an agent gives `wait_for` the demo project's folder (`demo`), the card is read from that demo's board, every second. Without it, the team's board is read as before. Nothing changes on screen, and a company has nothing to do.

**The problem, seen again:** demo card #901 and the team's card #901 are different cards. The demo's was in Review, the team's in Backlog. A wait without `demo` watched the team's, and now says so: "The card is in Backlog on the team's board."

**How it was tried:** the copy's real waiting tool was called the way an agent calls it, against this copy's running demo board, while a second process moved a demo card.

- [x] A wait on a demo card ends when the card moves
  Demo card #50 was moved after 3 s to To do, and the wait ended at 6 s. Moved back to Backlog, the wait ended at 7 s. It is back where it was.
- [x] When both boards have the same card number, the demo's card is read
  #901: Review on the demo's board, Backlog on the team's.
- [x] A folder that isn't your own demo is refused, and the message says how to wait instead
  Tried another folder and an empty one. A link leading out of a demo is covered by a test.
- [x] A missing card, or a folder without a board, says how to wait instead
  A card missing from the team's board also says to name the demo.
- [x] Without a demo, the team's board is read as before
  Every 15 seconds, so a wait of 3 s answered after 15 s. That is unchanged.
- [ ] A Build or Mimic session using `demo` by itself
  It takes effect once this is merged and Kobble is updated.

**Worth knowing:** the column names are "To do" and "Building", while the command-line list calls them "Ready" and "In progress". A wait for "Ready" never ends by itself, but each answer says which column the card is in. The team's board already behaved this way.
