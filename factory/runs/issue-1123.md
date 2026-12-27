# One row, one height

Buttons and fields side by side now have the same height, a suggested answer is framed and marked **Suggested**, and the design guide says which part to take and how parts go together.

## What is different

- [x] **Two sizes only.** 32px in page heads, forms, dialogs and beside a field; 28px in rows, cards and panels. Small buttons still take a finger press on at least 40px.
- [x] **Suggested looks the same everywhere:** a thin blue frame, a light blue ground and the badge.
- [x] **The Button page is followed:** no red or unused kinds, icons where the guide asks for them, and "Add" on Signals now says "Add interviews or notes".
- [x] **The guide says how to use the parts:** "Which one do I take?", "Together", pages for the parts that had none, and a list of the rest.
- [x] **The Slack example** is a proper row with **Connect** at the right.
- [x] **It can't easily drift again:** an old size or kind is a type error, a lint rule refuses a hand-set height, and a test names a shared part the guide forgets.

![System before: head buttons 36px](issue-1123-before-system.png)
![System after: head buttons 32px](issue-1123-after-system.png)
![Signals before](issue-1123-before-signals.png)
![Signals after: the button says what is added](issue-1123-after-signals.png)
![The Switch guide page before](issue-1123-before-guide-switch.png)
![The Switch guide page after](issue-1123-after-guide-switch.png)
![The Button guide page](issue-1123-after-guide-button.png)
![A stuck card's suggested answer](issue-1123-after-suggested-stuck.png)
![A suggested amount on a board](issue-1123-after-suggested-board-2.png)

## The newest main is in

- [x] One clash, on an open Signals ticket: it keeps the new "how often this error happened" line and the new buttons.
- [x] The new stopped-card boxes from main used button sizes this card removed. They now use the small size, and "Show" has an icon.
- [x] All tests, lint, types and format pass. The server's tests were run in three groups, because one full run took longer than 10 minutes on this busy computer. Coverage was not measured again.
- [ ] The stopped-card boxes were not looked at in a browser after the merge.

## Tried (before main came in)

- [x] Main pages and every guide page at 1440 and 390px, in English, Italian and German: no uneven row. The only two are the guide's own "Not" examples.
- [x] The open card, Needs setup and the stuck-card box in English.
- [x] A fresh agent with only the guide did three small tasks (rename in a row, connect a service, a question with a suggestion). It picked the right parts, but found unclear spots, which the guide now answers. It was not run again after those additions.

## Not tried

- [ ] Suggested in a real browser on a chat answer, a goal question, a card waiting on the Factory page and the AI model tiles. They use the same shared part.
- [ ] Every suggested place in all three states (not picked, picked, another one picked).
- [ ] A press on a real touch screen.

## Good to know

- The demo project doesn't hold Kobble's guide, and draws live examples only in Kobble's own repository. I added both to the throwaway demo for measuring and removed them afterwards.
- I switched the builder on for a moment in the demo (made-up AI) to see the stuck cards, then off again.
- Stand-ins were on: the board and the outside world are made up.
- Your copy has no `packages/dashboard/.env` or `packages/server/.env`, and the products keep no example file. An example settings file for each would help.
- On a German phone the Marketplace page scrolls sideways a little. This card didn't change those tabs; it is now card #1161.
