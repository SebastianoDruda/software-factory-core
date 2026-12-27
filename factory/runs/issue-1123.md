# One row, one height

Buttons and fields side by side now have the same height, a suggested answer is framed and marked **Suggested**, and the design guide says which part to take and how parts go together.

## What is different

- [x] **Two sizes only.** 32px in page heads, forms, dialogs and beside a field; 28px in rows, cards and panels.

  ![System before: head buttons 36px](issue-1123-before-system.png)
  ![System after: head buttons 32px](issue-1123-after-system.png)
  ![Signals before](issue-1123-before-signals.png)
  ![Signals after: the button says what is added](issue-1123-after-signals.png)

- [x] **Suggested looks alike:** a thin blue frame, a light blue ground and the badge. Seen on stuck cards, board cards, the AI model tiles and in the guide.

  ![A stuck card's suggested answer](issue-1123-after-suggested-stuck.png)
  ![A suggested amount on a board](issue-1123-after-suggested-board-2.png)

- [x] **The guide says how to use the parts:** "Which one do I take?", "Together", a page for each part that had none, and the Slack example as a proper row with **Connect**.

  ![The Switch guide page before](issue-1123-before-guide-switch.png)
  ![The Switch guide page after](issue-1123-after-guide-switch.png)
  ![The Button guide page](issue-1123-after-guide-button.png)

- [x] **The new hand-off card follows too.** It came in with main: **Open** and **Try again** are now small white buttons with an icon, and the guide lists the card.

## Tried, with main already in

- [x] All checks and tests pass, with the hand-off card put right.
- [x] The main pages at 1440 and 390px, in English: no uneven row and no sideways scrolling.
- [x] Every page of the guide at 1440 and 390px, in English, with the examples drawn. The only uneven rows are the two "Not" examples, which are meant to be.
- [x] The stopped-card boxes: on the Factory page and in the popup.

  Fixed here: in the popup, **Try again** and **Show details** were small beside two normal buttons.

  ![The popup with all buttons normal](issue-1123-try-popup.png)

- [x] A small button still takes a finger press on about 40px (emulated touch screen, Factory, System and Signals).

## Tried before main came in (by the builder)

- [x] Main pages and guide pages in Italian and German too.
- [x] A fresh agent with only the guide did three small tasks. It took the right parts; the unclear spots it found are now answered in the guide. It was not run again after that.

## One thing to look at

On the AI model tiles, **Sonnet** keeps its blue frame while **Provider default** is ticked. The default is not counted as a pick of yours. If it should count, only the badge would stay.

![Sonnet framed while Provider default is ticked](issue-1123-try-models.png)

## Not seen

- [ ] The hand-off card in a chat, after its buttons changed.

  Hand something to Bolt from Sprocket or an exploration: **Open** should be a small white button.

- [ ] The rows of tickets on Signals.

  The made-up AI never finished sorting, so no rows appeared. Open Signals with real tickets: everything on a row should be 28px.

- [ ] Suggested in a chat answer, in a goal question and on a card waiting on the Factory page.

  The demo had none of these on screen. They use the same shared part.

- [ ] A press on a real touch screen.

## Good to know

- To see the guide, I put it into the throwaway demo and let the demo draw its examples, then removed both.
- I switched the demo's builder on to see the stuck cards, then off. One made-up stuck card (#914) got an answer from my press.
- Stand-ins were on: the board, the outside world and the AI were made up.
- Your copy has no `packages/dashboard/.env` or `packages/server/.env`, and there is no example file. One for each would help.
- On a German phone the Marketplace page scrolls sideways a little. This card didn't change those tabs; it is card #1161.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsettings%22%2C%22setUp%22%3A%22%22%7D -->
