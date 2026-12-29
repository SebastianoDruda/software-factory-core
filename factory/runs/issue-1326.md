# The waiting tool can now wait for a demo card

An agent can now give `wait_for` the demo project's folder (`demo`). The card is then read from that demo's board, every second. Without it, the team's board is read as before. Nothing changes on screen, and a company has nothing to do.

**How it was tried:** the waiting tool from this copy was started and called the way an agent calls it, against this copy's demo board (made-up cards), while a second program moved a card. The demo cards are back where they were.

- [x] A wait on a demo card ends when the card arrives

  Demo card #50 was moved from Backlog to To do and back while the wait ran. Each time the wait ended within about a second of the move: "The card is in To do on the demo's board." A card that never arrives gives "Not yet", with the column it is in.
- [x] When both boards have a card with the same number, the demo's card is read

  #901 was "in Review on the demo's board" with `demo`. Without it, the answer was "in Backlog on the team's board", from a stand-in for the team's board.
- [x] A folder that isn't your own demo is refused, and the message says how to wait instead

  Tried a misspelt name, another card's demo, the copy itself, the demo's home folder and an empty value. A bare folder name without `../` or the full path is refused too.
- [x] A missing card, or a folder without a board, says how to wait instead

  A card missing from the team's board also says to name the demo.
- [~] Without a demo, the team's board is read as before

  Seen with the stand-in only: I did not read the real GitHub board. As before, it looks every 15 seconds, so a 3-second wait answers after 15.
- [ ] A Build or Mimic session using `demo` by itself

  Not tried: no agent session was started in the demo. It takes effect once this is merged and Kobble is updated.

**Worth knowing:** the tool and the demo's page call the columns "To do" and "Building", while the command-line card list says "Ready" and "In progress". A wait for "In progress" does not end by itself, but its answer says "The card is in Building".
