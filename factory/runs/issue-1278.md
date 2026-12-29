# Doodle shows different ways, brings ideas and covers everything

In Kobble and in a chat with the `plan` skill, Doodle now:

- shows really different ways and says which it would take
- brings an idea of its own
- reads the design pages before it draws, and changes them when you decide how something looks
- names the plan's three parts **Product, Tech, UI/UX**, also in plans written before
- lists **What I'll remember** with what you'll get

Companies have nothing to do: the next upgrade brings it.

![What you'll get, with What I'll remember](issue-1278-mimic-remember.png)

I tried it with the real Doodle in the made-up shop, to which I added a button page. These are single runs, so the AI may not do the same every time.

## What I fixed

- **No idea came after picking a way.** In the weekly box talk the Expert's question took its place each time. I added a few words to Doodle's new page, and in the next talk an idea came first.
  ![One idea, ahead of the Expert's question](issue-1278-mimic-idea.png)
- **A rule you never said was listed as new.** When Doodle narrowed a sentence on the button page, the unchanged half showed in the list. **Forget it** on it deleted a rule the shop already had. That half is no longer listed, and **Forget it** on the new sentence puts the old words back. Checked by tests, not replayed with Doodle.
- **A remembered line could read as half a sentence** ("From then on an order can no longer…"). Doodle is now told that each line must make sense by itself.

## What I saw

- [x] An open wish gets different ways, a pick with why, and an idea

  ![Two ways for the weekly box](issue-1278-mimic-two-ways.png)

  Three ways for a Monday reminder, two for pausing a box, three for when an order can still be cancelled. The clear "One idea" came only after my fix.
- [x] A small change of words is just made, with no alternatives
- [x] "Looks good" with things open brings the next question, not a hand-off
- [x] The first drawing of a cancel button follows the button page, in Kobble and in the chat
- [x] Two changes of mind end with only the last one on the button page

  Red link first: Doodle asked before changing the page. Then grey: written.
- [x] A new talk follows the changed button page without being told ("Stop the box" came as a grey link)
- [x] Before the hand-off the list shows, and a line taken out is gone, also after a reload

  At the hand-off Doodle put a changed sentence back and said the page now said both things.
- [x] A plan in the old parts opens under the new names, and a change lands in the right part

  ![An old plan under the new names](issue-1278-mimic-old-plan.png)
- [x] The chat with the `plan` skill works the same way

  A helper followed the skill in a small made-up folder. It drew the white button, asked before changing the page, brought one idea, listed What I'll remember, took the line out when told, and wrote a plan in Product, Tech, UI/UX.

  ![The chat's drawing](issue-1278-mimic-chat.png)
- [x] The list fits on a phone

  ![On a phone](issue-1278-mimic-phone.png)

## What I didn't see

- [ ] Talks before and after, side by side

  I ran no talk on the old version. These are Bolt's runs from building it:

  | Talk | Before | After |
  | --- | --- | --- |
  | "Where is my parcel?" | Two ways and a pick, no idea | Three ways, a pick with why, one idea |
  | "Looks good" with things open | No hand-off offered | The same |
  | A small change of words | Made, no alternatives | The same |
  | "Grey underlined link, everywhere" | Could not edit the button page | Changed the page, with an example |
  | Before the hand-off | Nothing about what was kept | What I'll remember |
- [ ] A liking goes to `taste/`, and a rule is asked before it is written

  I did not say either in my talks. Bolt reports both worked. To try: tell Doodle "one drawing is enough for me", then "that goes for everything we build".
- [ ] Changed design pages reach another computer through real GitHub

  Only tests with a made-up one.

## Worth knowing

- When Doodle rewrites two sentences at once, **Forget it** removes the new one and relies on Doodle to put the old words back at its next answer. If the talk is left right there, check the design page in the pull request.
- A team's own `factory/doodle/SKILL.md` replaces Kobble's, so it does not say the two new pages always hold.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fplanning%22%2C%22setUp%22%3A%22an%20exploration%20with%20the%20idea%20%5C%22People%20should%20be%20able%20to%20stop%20their%20weekly%20box%20without%20phoning%20us%5C%22%20real%20AI%22%7D -->
