# One question at a time: the Expert asks what it noticed, and a yes sends

**What is different**

- The Expert reads the plan **before** you see what you will get. Each real choice is one question in its box: what it noticed, **Why?**, the answers, and **Let Bolt decide**.
- **Hand off only sends.** Nothing is read or asked after your yes. What nobody settled goes into the plan as left to Bolt.
- You can ask **What does the Expert think?** under Not sure?, on every card of the board and at every part of the plan.
- **Gone:** the Expert's own points (Do it, Leave it, Reply), Let's settle it, the question before the first drawing, and new house rules being proposed. Your confirmed rules stay, and old explorations still show what was said.
- While a plan goes to Bolt, Doodle's sheet flies over to him.
- **Fixed after the factory's check of the built page:** on a busy computer a sketch could say "This card stopped working" although nothing had failed. It no longer does.
- **Also fixed:** the quick check while building (`verify --near`) crashed on a change that deletes a file.
- Nothing to do by hand after the upgrade.

**Pictures** (made-up page data in a demo project)

![The Expert's question, one box](issue-1177-box.png)
![Why? opens what happens and the answers compared](issue-1177-why.png)
![What you get, read by the Expert](issue-1177-answered.png)
![On a phone](issue-1177-phone-en.png)
![On a phone, German](issue-1177-phone-de.png)
![On a phone, Italian](issue-1177-phone-it.png)
![German on a computer](issue-1177-computer-de.png)
![Italian on a computer](issue-1177-computer-it.png)
![On its way to Bolt](issue-1177-flight.png)
![Handed off](issue-1177-landed.png)
![With reduced motion, standing still](issue-1177-landed-reduced.png)
![On its way, on a phone, German](issue-1177-phone-flight-de.png)
![Handed off, on a phone, German](issue-1177-phone-handed-de.png)

**How long, how much AI** (real AI, demo project, few runs)

- The read before "what you will get": **24 and 36 seconds**; 3,700 to 5,800 characters read, 2,400 to 4,900 written.
- A look along the way: **6 to 29 seconds**, in the background; 2,600 to 15,700 characters read, under 2,500 written.
- A look you ask for: 15 seconds.

**Proofs**

- [x] With real AI, a gap is found and asked as one short question in the Expert's box; Let Bolt decide, then Hand off makes the card, and the Expert does not look again.
- [x] With real AI, a plan with nothing left open says so, and Hand off sends at once.
- [x] With real AI, a look along after a good choice says nothing.
- [x] Sending only sends, and open points go to Bolt (automatic test; also `kobble hand-off` prints them, by the test of the route it uses).
- [x] You write while it looks, or it cannot run: nothing is held up (automatic tests).
- [x] Why? shows what happens and the answers compared, its links work and no script in it runs.
- [x] The flight on a computer in English, German and Italian keeps the card's height when sending or handed off.
- [x] The flight on a phone in all three languages keeps the card's height when sending or handed off.
- [x] On a phone, what it noticed, the question and the answers are in view together.
- [x] Doodle's instructions about this are not longer than before.
- [x] The Board gallery still holds with the new button on each card.
- [x] The built page opens and works, also on a very busy computer (five of six runs; the sixth ran out of the time I gave it).
- [ ] With real AI, three times each: it stays silent when it should and speaks when it should.
- [ ] Sending with words in the chat or from Sprocket's window, with real AI.
- [ ] An old exploration with open points is opened and handed off, by hand (only its old messages were looked at, with made-up data).
- [ ] Somebody new reads Why? in 10 seconds.

**What I am unsure about**

- **It may speak too often or too little.** That rests on its written guide, and I saw only a handful of real runs. The usage log now keeps each look and what became of it, so you can judge.
- You wait half a minute once, before you see what you will get.
- In one real run you had said "no questions", and Doodle settled all three findings by itself. You see that it was read, not what it settled.
- One automatic test about sorting signals failed once in the full run and passed on its own. It looks like timing under load, not this change.
- The "Expert is looking" glow cannot be kept as a card in the Board gallery, because it only exists while it looks.
- Found beside this: #1218 (some of Doodle's steps only say "Used a tool") and #1227 (checking a page change runs every test).
