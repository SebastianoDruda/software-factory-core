# The demo keeps the builders' throwaway files out of pull requests

A card built in the demo no longer commits what Bolt put in `factory/scratch/`. Test pictures, prototype pictures and chat pictures stay out too. Only the demo projects are touched: no company's files change.

- [x] A card built by Bolt gives a pull request without scratch files

  I built card #49 in the demo project and asked for a small change and a screenshot, as in the report. Bolt left browser logs and page records in `factory/scratch/`. The pull request holds only these six files:

  - the change: `shop/src/features/home/components/item-cards.tsx` and its test `shop/test/home.test.tsx`
  - the card's proof: `factory/runs/issue-49.md` and three pictures beside it

- [x] The checks run once

  Each step of the build ran once, and the card went to Review as "Works". It was not sent back. The card showed no "Looking back" section.

- [x] The second demo project (Portal) has the same fix

  Its ignore list holds the same new lines. I did not build a card there.

- [x] A test keeps the demo in step with a set-up project

  The environment tests pass (3 of 3). The new one fails if a set-up project gets a new ignore line and the demo does not.

A demo that is already running picks up the fix when it is next made afresh. Branches that already hold scratch files stay as they are.

In this copy's demo project, #48 is now in Backlog, #49 is in Review and Bolt is switched off again.
