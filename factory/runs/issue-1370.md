# Doodle's plans now follow the design pages, in every state of a screen

Only the words of the skills changed, for every product. Nothing new is on screen.

- **Doodle** reads the design overview and opens the pages for what changes, and for each state a changed screen can be in, also when it draws nothing. Each state gets a line in the plan that points to its page.
- **Bolt and Mimic**: a plan that goes against a design page without a reason is a mistake in the plan. Bolt follows the page and says so; Mimic reports it.
- The same is in the plan skill (chat) and in the planning of tickets with nobody in the talk.

## Before and after, with the real Doodle

The idea was #1284's first two paragraphs, on a copy of this project from before #1284. Every run got the same second message: take your suggestion, decide the rest and write the plan.

**Before (3 runs):** none told the two empty states apart. A typical line:

> With no ideas yet, the page shows the box, one sentence on what an idea's board is, and the way to Signals. The example board goes.

**After, with the final words (2 runs):** both cover both states.

> - **Nothing ever:** as in [empty pages] with the field itself: the box, one line under it saying what happens, and quietly **Explore a signal**. The example board goes.
> - **Nothing current, but some before:** one line, "Nothing being explored", then the folded line.

> - Empty, never had an idea: as in [empty pages], where the field itself is the way in. The large empty card with its example board goes; under the box stands one line, "Ideas you are working on show here."
> - Empty because every idea is done: the existing line "Nothing being explored", no button.

Both also pointed to the pages on waiting and problem boxes for sending and failing.

**It took three tries at the wording.** The first words (6 runs in all with the first two versions, and 1 with the third) still gave one "no ideas yet" state, because Doodle did not open the empty-pages design page. So 2 runs is all that backs the final words. It is a good sign, not a guarantee.

**The price:** plans for a big wish got longer (6,400 and 8,400 characters, against 4,500 to 5,400 before).

## What I tried

- [x] A one-word button wish: no question added and no longer
      "What you'll get" came after 135 s with the new words and 184 s with the old ones. One run each.
- [x] A small made-up shop with no design pages
      Doodle followed its customers page and planned "no orders yet" and "every order removed". This ran with the second version of the words.
- [x] Bolt's guide with a made-up plan that goes against a design page
      A fresh agent followed the page instead and wrote on its page that it had, and why.
- [x] Mimic's guide with the same plan, already built
      A fresh agent reported it as a mistake in the plan.
- [ ] Planning in a chat (the plan skill) and planning a ticket with nobody in the talk
      The words changed there too, but I did not run them.

## Please clean up

- While adding test projects, one click added your **home folder** as a project in the test Kobble. It made `/home/planiel/factory/` (`settings/` and `setup.json`), and its setup started a short AI look at your home folder. I may not delete outside my copy, so please delete that folder. It did not exist before 14:42 today.
- The test agent for Bolt's guide wrote a small check script in `/tmp` and removed it.

The page and server have no example `.env` file; adding one to each would help the next copy.
