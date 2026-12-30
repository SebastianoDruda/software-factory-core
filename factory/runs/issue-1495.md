# New tickets on Signals say what the problem is

The title is now the problem as somebody met it, and the text says what goes wrong, not what should be true instead. This takes effect for tickets Sieve writes once the change is released and installed. **The open tickets on the board are not reworded yet** (see the end).

## What changed

- **Sieve's guide** asks for the problem, in what people are saying, with made-up pairs of a wrong and a right title. A wish follows the same rule.
- **Doodle's and Bolt's guides** now work out what should happen from the problem and from what was agreed, and ask when neither settles it.
- **A clear ticket handed to Bolt** now also says where the broken rule was agreed. Without this, Bolt would have lost the goal along with the old text.
- A project with its own `factory/sieve/` files keeps its own rules.

## Tried with the real AI, on made-up signals from a bike repair shop

- [x] Sieve on a bug, something slow, a wish and an open question: every title and text said the problem, none said what should be true or how to solve it, and I saw nothing added that wasn't reported
  - "The same drop-off slot is booked and confirmed twice"
  - "The week view takes about twenty seconds to open on the workshop tablet"
  - "Telling a customer their bike is ready means copying their number into a phone"
  - "A job with a missing part blocks the day, and deleting it loses track of the bike"
- [x] Doodle on the double booking: "What should happen: one customer gets the time and the confirmation. The other is told it was just taken and can pick another", taken from the shop's blueprint
  - The details it chose itself, such as the message, are marked "I decided". It said the cause is unknown, since the made-up shop has no code.
- [~] Doodle on the slow week view: it chose "about two seconds" as the goal itself instead of asking
  - It marked this "I decided". This was an open ticket, which Doodle would not normally plan, but a small slow-something ticket could get a number the same way.
- [x] The tests near the change, types, lint and format pass

## The open tickets

- [ ] Reword them on the board: not done. My copy can't write to the board's tickets or reach Sieve's records of who edited what.

The real Sieve rewrote a copy of the 11 tickets it wrote that are in the Backlog. Nothing on the board changed. I could not see whether somebody had edited one of them.

| Ticket | Title today | Proposed |
| --- | --- | --- |
| #1122 | A run lists sessions that belong to another run | A run lists sessions of another run, or none, and a stopped step does not say why |
| #1173 | The test of Doodle's notes on a sketch gives the same answer everywhere | A test of Doodle's notes on a sketch fails on one computer, whatever change is being built |
| #1188 | Kobble's own tests pass whenever the code is right, also when many run at once | Kobble's own tests fail in files a card has not changed |
| #1311 | All tests finish quickly enough not to hold up cards | A full run of all tests takes from 6 to more than 20 minutes and holds up cards |
| #1314 | Agent evals accept a right answer however it is phrased | An agent eval marks a right answer as failed when it is phrased in other terms |
| #1316 | Kobble sometimes ends without saying why | (unchanged) |
| #1379 | The quick check of a card's changes stays quick | The quick check of a card's changes took about 7 minutes of an 8-minute session |
| #1408 | The feature check's agent starts soon after its step, or the run says why not | A run stands still at the feature check without saying why |
| #1420 | Page builds during a card's check stay short | Two page builds during a card's check took roughly four minutes each |
| #1492 | A tested card gets merged even when main keeps moving | A tested card starts its merge over again and again because main has moved on |
| #1494 | Trying a card out by hand does not take up most of a session with a few long runs | Three long script runs took up most of a session while a card was tried out by hand |

#1122 and #1316 end with a question to the team in their text. In the rewrite the question left the text; it belongs in the ticket's question field, which shows on the Signals page but not on the board.
