# Planning now starts with a box, and each idea is one picture and a title

You write your idea into **What do you want to plan?** on the Planning page. Only when you send it (or start talking) is anything made.

![The Planning page with the box and the cards](issue-1284-planning.png)

Three made-up ideas, sent through the box to the real Doodle, which named and drew them itself:

![Three ideas side by side: a printed order list, a menu with a New tag beside the lines, a phone saying an order is ready](issue-1284-three-ideas.png)

(The other cards were hidden for this picture, so the three stand in one row.)

## What I tried

It does what the card asks, as far as I could see. I used the built page and the real Doodle, on the demo project.

- [x] Typing without sending makes nothing, and a box with only spaces cannot be sent.
- [x] A double press on Send made one exploration, not two. Doodle answered, named it "The orders of a day can be printed" (despite my typo) and drew a printer.
- [x] A picture alone starts one too. It said "Not named yet" until Doodle named it.
- [x] A send that fails keeps the words or picture in the box, with the reason under it, and sending again works.

  ![The words still in the box after a failed send](issue-1284-not-sent.png)

- [x] A call without a word leaves nothing behind. The browser here cannot run speech, so the call only said why.

  ![The call saying why it cannot run here, on an exploration not named yet](issue-1284-talking.png)

- [x] After a restart, an old empty "New idea" was gone and one with a talk was still there.
- [x] "New idea" on Home opens Planning with the cursor in the box.
- [x] Beside Signals and Factory, at a phone's width, and in Italian and German. Idea titles stay in the language they were written in.

  ![The Signals page](issue-1284-beside-signals.png)

  ![The Factory page](issue-1284-beside-factory.png)

  ![Planning on a phone](issue-1284-phone.png)

- [ ] Talking with a real microphone, up to Doodle's answer: not tried, there is none here. To check: press the microphone in the box, say an idea, and see it become a card.
- [ ] Asking Sprocket for a new exploration without saying what about takes you to the box: not tried by me.

## What I fixed

- Reloading the page right after starting a call from the box started the call, and so the microphone, again. It no longer does.
- An old "New idea" that had a talk in it was still shown as "New idea". It now shows as "Not named yet" until Doodle names it. The saved file is not changed.

## Good to know

- **Words typed and not sent are lost** when you leave the page. The card says nothing is saved before sending, so I left it.
- **Ideas open already** have no picture yet. They get one, and a clearer title, with Doodle's next answer.
- **Each new drawing is one extra, small run of the AI**, beside the talk.
- **A drawing that is slow or fails** holds up nothing; this is covered by tests, I did not force it.
- **Sprocket had no "New exploration" button** (only the docs still said so).
- **Home's open explorations show the drawings too.**
- **A prototype's picture** no longer carries the "Prototype · updated 2 min ago" label on its card.
- **Persona faces** are no longer on the Planning cards.
- **Doodle's style for the drawings** is in `packages/skills/doodle/picture.md`; a team's own `factory/doodle/picture.md` wins over it.
- The page and the server have no example `.env` file; adding one to each would help the next copy.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fplanning%22%2C%22setUp%22%3A%22%22%7D -->
