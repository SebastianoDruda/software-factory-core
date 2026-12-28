# Doodle shows different ways, brings ideas and covers everything

In Kobble and in a chat with the `plan` skill, Doodle now:

- shows really different ways, says which it would take, and brings an idea of its own
- reads the design pages before it draws, and changes them when you decide how something looks
- names the plan's three parts **Product, Tech, UI/UX**. Plans with the old headings open and change under the new names.
- shows **What I'll remember** with what you'll get

Companies have nothing to do: the next upgrade brings it.

![What you'll get, with What I'll remember](issue-1278-remember.png)

## Before and after, with the real AI

The same made-up talks, in a made-up shop to which I added a button page.

| Talk | Before | After |
| --- | --- | --- |
| "Where is my parcel?" | Two ways and a pick, no idea of its own | Three ways, why it would take one, then "One idea: name the arrival day in the email" |
| "Looks good" while things are open | Asked the open question, no hand-off offered | The same |
| A small change of words | Made it, no alternatives | The same |
| Cancel button, first drawing | Followed the button page | Followed it |
| "Grey underlined link, everywhere" | **"I wasn't allowed to edit the Button page"**: wrote a contradicting note on the front page | Changed the button page itself, with an example |
| Before the hand-off | Nothing about what was kept | What I'll remember, each line removable |

So "looks good" and small changes already behaved well. The differences are the ways, the ideas and the memory.

![Before: a grey link in the drawing, but the button page could not be changed](issue-1278-before.png)

## Kobble and the chat, side by side

| Step | In Kobble | With the `plan` skill |
| --- | --- | --- |
| First drawing of a cancel button | White with a grey outline, as the button page said | The same |
| Changed twice, then moved on | Only the last word written, once | Only the last word written, once |
| "One drawing is enough for me" | `taste/` | `taste/` |
| "That goes for everything we build" | Asked before writing the rule | Asked before writing the rule |
| Hand-off question | What I'll remember; a removed line was gone | The same, as a list in text |
| New talk, another thing to cancel | Grey underlined link, unasked | Grey underlined link, unasked |

![Next talk in Kobble](issue-1278-next-talk.png)

![Next talk in the chat](issue-1278-chat-next-talk.png)

## What must be true

- [x] Three open wishes (parcel, gloves, spring): different ways, a pick, an idea nobody asked for.
  My first wording gave no idea and once no reason. I sharpened two lines of the agreed text, then tried each wish once more. That is one run each, so the AI may not do it every time.
- [x] A small change brings no made-up alternatives or ideas.
- [x] "Looks good" with things open: no hand-off offered.
- [x] A plan in the old parts opens, and a change lands in the right part (tests, and seen in the page).
  ![An old plan under the new names](issue-1278-old-plan.png)
- [x] No old part name is left on a screen, in a tool or in a guide.
  This repository's own installed copies of the skills still have them until its next upgrade.
- [x] In both, the first drawing follows the button rule.
- [x] In both, two changes of mind end in one written rule.
- [x] In both, the button page is changed with an example, and a new talk follows it.
- [x] A liking goes to `taste/`, a rule is asked first, the cut-off went into the plan.
  In the chat, "our team marks orders as sent" was also kept as a fact about the business.
- [x] Before the hand-off both show what will be remembered, and a removed line is not kept.
- [x] Both talks, before and after, are above. "Before" was run in Kobble only, not in the chat.

## Please check

- **A split rule can show as new.** "Cancelling or removing is a white button" became two rules, and the unchanged half is listed too. **Forget it** on it removes that half; Doodle is then told to put the old sentence back.
- **The chat once read "everywhere" widely.** In one of two runs it made removing an item a link too, not only cancelling.
- **Which pages count as design pages.** A named page brings its folder along. A page in `docs/` itself or in a general folder such as `docs/built/` counts alone, so unrelated pages are not shared.
- **A team's own `factory/doodle/SKILL.md`** replaces Kobble's, so it does not say the two new pages always hold.
- **Not tried:** sharing the design pages between two computers through real GitHub (tests with a made-up one pass).
- The phone width of the new list is fine:
  ![On a phone](issue-1278-phone.png)
