# You always see that something is handed off

**What is different**

- One card with Bolt's face in the chat now says where a hand-off is, and changes in place: On its way, then Handed off, a question, Planned, or Not handed off with Try again. The label at the top says the same.
- Sprocket's window stays open with that card until you close it, and the Factory page shows the new card at once.
- Kobble's tools are no longer cut off after 60 s, and Doodle's `send` answers within seconds, so Doodle no longer says it "timed out".
- Sprocket is told which cards are paused or waiting, and a single card is read without reading the whole board.

![Sprocket's window while the plan is on its way](issue-1149-window-on-its-way.png)
![Sprocket's window once it is done](issue-1149-window-done.png)

**Each row, on a computer and a phone, in English, Italian and German** (these states were put into the page by hand, to show every one)

![Every row on a computer](issue-1149-rows-computer.png)
![Every row on a phone](issue-1149-rows-phone.png)

**Proof**

- [x] A hand-off slowed to about 80 s, with the real AI: "On its way" stayed up through a page reload, then "#921 is in To do", and #921 was on the Factory page.
  ![Still on its way after a reload](issue-1149-real-reloaded.png)
- [x] A slowed hand-off that fails: Doodle only said it was handing it over, and the card said "Not handed off".
  ![A real failed hand-off](issue-1149-real-failed.png)
- [ ] The same, run for real, for a hand-off held for a question and for a Planned one. Only their looks were checked, plus tests.
- [ ] A signal handed to Bolt by Sprocket, seen in the app. Only tests cover it.
- [x] "make sure the tickets are picked up again", with the real AI, **once**: answered in about 16 s and named the paused cards.
  ![Sprocket's answer](issue-1149-sprocket-answer.png)
- [ ] Three runs before and after, with four paused and five waiting cards. The demo board is set up differently, and I did not run the old version.
- [ ] `wait_for` for five minutes really waiting five minutes. A test checks the longer limit is set for Claude and Codex; a live wait was not tried.
- [ ] One card on a real board of over 500 in under 2 s. A test checks the whole board is not read; the time was not measured.

**Worth knowing**

- #1128, #1143 and #1147 are most likely fixed by this. Close them once a long wait has been seen to work.
- In the run above, Sprocket switched the demo project's builder on to answer. I switched it off again.
- Once, a first message to Doodle on the demo's "Your order is in" stopped with "The conversation was closed"; Try again worked. I don't know whether this card has anything to do with it.
- The real hand-offs made #921 in the demo project. The slow-down used for them was a temporary edit and is gone.
- The last full test run on this computer did not finish within my 10 minutes. The page, core and kit tests (900) and this card's server tests pass; the other checks pass.
- The copy has no example settings file for `packages/server/.env` and `packages/dashboard/.env`; please add one.
