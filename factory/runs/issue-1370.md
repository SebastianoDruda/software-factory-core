# Doodle's plans now follow the design pages, most of the time

Only the words of the skills changed, for every product. Nothing new is on screen.

- **Doodle** reads the design overview and opens the pages for what changes, also when it draws nothing. Each state of a changed screen should get a line in the plan that points to its page.
- **Bolt and Mimic**: a plan that goes against a design page without a reason is a mistake in the plan. Bolt follows the page and says so; Mimic reports it.
- The same is in the plan skill (chat) and in the planning of tickets with nobody in the talk.

**For you to decide:** with the final words, 3 of 4 real Doodle runs got #1284's two empty states right. One still merged them. Before the change, 0 of 3 did. Is that good enough to merge, or should the wording get another round?

## What I tried

- [~] Doodle's plan covers both "never had anything" and "nothing open now", as the design page has them
      The real Doodle, on a copy from before #1284, with #1284's first two paragraphs, then "take your suggestion, decide the rest and write the plan".

      **Before (3 runs, Bolt's test):** none told the two apart. For example:

      > With no ideas, the box stays and under it is one line, "Nothing being explored", with a quiet "Explore a signal" link.

      **After, good (Bolt's 2 runs and 1 of my 2):**

      > - **Nothing ever there:** under the box, one calm block says what will be here, with a quiet "Explore a signal" button. The box itself is the way to begin.
      > - **All done, nothing current:** one line, "Nothing being explored", and no button.

      **After, wrong (my other run):**

      > - **No ideas yet, or none open:** as in [empty] "the field itself": only the box [...]. There is no "all done" line, because the box already says what to do.

      It opened the design page and linked it, but put the two states in one. The page asks for one line when all is done. Doodle gave a reason for leaving it out, but did not point out to the person that this goes against the page. A second message of "no more questions" may have played a part.
- [x] A project with no design pages
      A small made-up shop, with the final words. The plan has "No orders ever" and "All orders removed" as separate lines, taken from how its customers page does it. It asked no question.
- [x] A one-word button wish: no question added and no longer
      Bolt's test, one run each. "What you'll get" came after 135 s with the new words and 184 s with the old ones. I did not repeat it.
- [x] Bolt's guide with a made-up plan that goes against a design page
      Bolt's test: a fresh agent followed the page and wrote on its page that it had, and why.
- [x] Mimic's guide with the same plan, already built
      Bolt's test: a fresh agent reported it as a mistake in the plan.
- [ ] Planning in a chat (the plan skill) and planning a ticket with nobody in the talk
      The words changed there too. Nobody ran them.

## Also worth knowing

- The card asked that the guides do not get noticeably longer. Doodle's two guides grew from 1,305 to 1,489 words, and Bolt's and Mimic's screen guides roughly from 130 to 220 together.
- Plans for a big wish got longer: 6,400 to 8,400 characters with the final words (4 runs), against 5,700 to 6,300 before (3 runs).

## Please clean up

- While adding test projects, one of Bolt's clicks added your **home folder** as a project in the test Kobble. It made `/home/planiel/factory/` (`settings/` and `setup.json`), and its setup started a short AI look at your home folder. Bolt may not delete outside the copy, so please delete that folder. It did not exist before 14:42 today. It is still there.
- Bolt's test agent wrote a small check script in `/tmp` and removed it.

The page and server have no example `.env` file; adding one to each would help the next copy.
