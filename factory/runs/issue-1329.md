# A refused card or arrangement no longer shows as put on the board

When the board refuses a card or an arrangement, its step is now left out of Doodle's list. Steps that did work stay. A refused call to the Expert is left out too. Chats already kept stay as they were.

![Five board calls at once, three refused: the list shows only the two cards that were added](issue-1329-mixed.png)

- [x] A refused card or arrangement shows no step, also after a reload
      Tried with the real Doodle in the demo project. In one turn all four calls were refused and none showed. In another, three of five were refused: the list showed only "Put a card on the board" for "Check the mail" and "Ring the bell", the two cards that really are on the board.
- [x] Doodle on Codex: a refused call shows no step
      One real turn on GPT-5.6-Luna. The change to a card that does not exist showed no step, and the new card "Wave hello" did.
      ![On Codex: the refused change is not listed, the added card is](issue-1329-codex.png)
- [~] A refused call to the Expert leaves no step
      Only seen in the automatic tests, which pass. I did not make the Expert refuse in the app.

What to know:

- When the Expert is called but cannot look, Kobble answers Doodle in words, not with a refusal, so "Asked the Expert" stays.
- On Codex, refused tool calls are reported; failed commands are not.

In the demo project I added three test cards to exploration X-3 ("Guests see right away their order went through"). I switched Doodle to Codex for one turn and set it back to Claude Code.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fplanning%22%2C%22setUp%22%3A%22an%20exploration%20with%20the%20idea%20%5C%22The%20basket%20is%20empty%20when%20people%20come%20back%20to%20pay%5C%22%22%7D -->
