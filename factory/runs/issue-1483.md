# The open Factory page now says when GitHub's hourly limit is used up

**What is different:** a Factory page you keep open now says by itself why the cards wait and until when. A card that stops meanwhile no longer shows a step it isn't on. Once the limit opens, the message goes away.

**It happened before the fix.** Build saw it in the demo: the open page stayed silent and the card still showed "Step: Sync with main", while Home already said the limit was used up.

![Before the fix: the open page says nothing about the limit](issue-1483-before.png)
![After: the message appears by itself](issue-1483-after.png)
![After, on a phone](issue-1483-phone.png)

I tried the finished version on the built page in the demo, never loading it again. GitHub's limit was pretended and a stand-in answered the agent's steps, so no AI was used.

- [x] The message with its time appears by itself, the moment the limit runs out
- [x] The card that was being built stops showing a step, and Bolt rests
  - It stays in the Building column with only its time and "On this computer". It has no pause line of its own, as planned: the message above covers all cards.
- [x] After the wait the message goes by itself and Bolt carries the card on
  - The limit opened at about 12:51:23 and the message was gone by 12:51:24.
- [x] Computer and phone width, with no sideways scrolling on the phone
- [x] The new test passes
  - It covers a refused reading, a card ending while the limit is used up, the wait for a new Kobble, and the limit opening. A card's single step does not read the board again.

The box is still headed "That did not work", as a freshly loaded page shows it today. The plan left its words and look alone.

The docs page on reading the board says this too. A company has nothing to do.

The demo cards I made are taken away again, the pretended limit is ended and Bolt is off. While Bolt was on, it also moved some of the demo's made-up cards along.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
