# Trying something now has the real AI, like the product

The made-up AI in prototypes and trial copies is gone, and so is the switch for the real one. There is nothing to press or set. Every other outside service (email, payments and so on) is still refused. Companies have nothing to do.

**It works as far as I could see.** In the demo, a pasted message and a spoken recording were each read by the real Sieve and sorted into tickets.

The recording said: "I never know when my order is on its way. Please send me a message on the day it will be delivered." It became the ticket "People get a message on the day their order is delivered":

![Signals after the recording was sorted, with the new ticket under Delivery and pick-up](issue-1172-recording.png)

The pasted message became "People know when their order is ready to collect":

![Signals in the demo after the pasted message was sorted](issue-1172-tickets.png)

**This reaches your computer only with the next Kobble release.** Until then, copies here follow your installed Kobble, so the AI stays made up unless `factory/scratch/real-ai` is in the copy. I used that old switch for the demo runs.

- [x] A pasted message is really read by Sieve and becomes a ticket
- [x] A recording is transcribed, read by Sieve and becomes a ticket
    The recording was a computer voice. Sorting started by itself once it was read.
- [x] A prototype's settings reach the real AI with nothing switched on
    Tried with the new code: a small program got one answer from Claude, and its call to another website was refused.
- [x] Opening the demo asks no AI by itself
    The seven new signals waited for **Go through them**.
- [x] No other outside service can be reached
- [x] The agents' texts are shorter than before
- [ ] A prototype of Doodle's and a try-out of Sieve's, each with an AI feature answering
    The demo shop has no AI feature, so there was nothing to watch answer. Both get the settings tried above. To see it, try a product that has an AI feature.
- [ ] A document file and a test run followed to a signal
    Not run. The card names them next to pasted text and recordings.

**Good to know**

- Trying anything with AI now counts against your AI usage.
- A prototype now also gets your computer's AI settings (names starting `ANTHROPIC_`, `CLAUDE_`, `OPENAI_`), which can include a key.
- A recording needs the speech program and its model on the computer. A copy cannot download the model, because that is another outside service. Your computer already has it.
- A product whose AI key sits only in its own `.env` still has no AI in a copy, because copies never get that file. An AI from a provider Kobble does not list is still refused. Both are as before with the switch on.

The reason is written down as decision 1172, which changes 0993. Stand-ins used here: the demo's made-up board.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
