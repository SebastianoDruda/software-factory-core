# Trying something now has the real AI, like the product

The made-up AI in prototypes and trial copies is gone, and so is the switch for the real one. There is nothing to press or set. Every other outside service (email, payments and so on) is still refused. Companies have nothing to do.

After your restart and with the latest main in, the docs check and the checks near the change pass here. The factory now runs its own again.

In the demo I pasted a message. The real Sieve read it, sorted it, and it became the ticket "People know when their order is ready to collect".

![Signals in the demo after Sieve finished](issue-1172-tickets.png)

**This reaches your computer only with the next Kobble release.** Until then, copies here still follow your installed Kobble, so the AI stays made up unless `factory/scratch/real-ai` is in the copy. I used that old switch for the demo run above.

- [x] A pasted message is really read by Sieve and becomes a ticket
    The message was sorted straight after it was read, without a separate press on **Go through them**.
- [x] A prototype's settings reach the real AI with nothing switched on
    Tried with the new code alone: Claude answered, and a call to another website was refused.
- [x] Opening the demo asks no AI by itself
    Its log shows one conversation with Claude, the one for the pasted message.
- [x] No other outside service can be reached
    Covered by a test.
- [x] The agents' texts are shorter than before
- [ ] A prototype of Doodle's and a try-out of Sieve's, each seen answering
    Not run. They use the same settings as above.

**Good to know**

- Trying anything with AI now counts against your AI usage.
- A prototype now also gets your computer's AI settings (names starting `ANTHROPIC_`, `CLAUDE_`, `OPENAI_`), which can include a key.
- A product whose AI key sits only in its own `.env` still has no AI in a copy, because copies never get that file. An AI from a provider Kobble does not list is still refused. Both are as before with the switch on.

The reason is written down as decision 1172, which changes 0993. Stand-ins used here: the demo's made-up board.
