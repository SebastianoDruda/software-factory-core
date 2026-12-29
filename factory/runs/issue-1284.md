# Planning now starts with a box, and each idea is one picture and a title

You write your idea into **What do you want to plan?** on the Planning page. Only when you send it (or start talking) is anything made.

![The Planning page with the box and the cards](issue-1284-planning.png)

Three made-up ideas, sent through the box to the real Doodle, which named and drew them itself:

![Three ideas side by side: a printed order list, a menu with a New tag beside the lines, a phone saying an order is ready](issue-1284-three-ideas.png)

(The other cards were hidden for this picture, so the three stand in one row.)

## What I tried

- [x] Sending "Let people print the orders of a day" opened the exploration with those words in the chat and Doodle answering, and added one card.
- [x] Three real ideas got the titles "The orders of a day can be printed", "The 'New' tag never covers dish names" and "Customers hear when their order is ready", each with a drawing.
- [x] A send that fails keeps the words in the box, with the reason under it.

  ![The words still in the box after a failed send](issue-1284-not-sent.png)

- [x] A call that ends leaves nothing behind. The browser here cannot run speech, so the call said why, and closing it removed the empty one.

  ![The call saying why it cannot run here, on an exploration not named yet](issue-1284-talking.png)

- [x] "New idea" on Home opens Planning with the cursor in the box.
- [x] Beside Signals and Factory, and at a phone's width.

  ![The Signals page](issue-1284-beside-signals.png)

  ![The Factory page](issue-1284-beside-factory.png)

  ![Planning on a phone](issue-1284-phone.png)

- [x] Tests cover: nothing made before sending, sending twice makes one, a picture alone, a call without a word, old empty "New idea" ones removed while one with a single message stays, and a failed drawing holding up nothing.
- [ ] Talking with a real microphone, up to Doodle's answer: not tried, there is none here.
- [ ] Italian and German on screen: the words are there, I only looked at English.

## Good to know

- **Ideas open already** have no picture yet. They get one, and a clearer title, with Doodle's next answer.
- **Each new drawing is one extra, small run of the AI**, beside the talk.
- **Sprocket had no "New exploration" button** (only the docs still said so). Asked for a new exploration without saying what about, it now takes you to the box.
- **Home's open explorations show the drawings too**, since they use the same picture.
- **A prototype's picture** no longer carries the small "Prototype · updated 2 min ago" label on its card.
- **Persona faces** are no longer on the Planning cards; the plan's card has only picture, title and one line.
- **Doodle's style for the drawings** is in `packages/skills/doodle/picture.md`; a team's own `factory/doodle/picture.md` wins over it.
- Your copy has no `.env` files and no example to make them from; an example file for the page and the server would help.
