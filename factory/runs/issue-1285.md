# Your own idea is an answer, and drawings lose the Doodle button

Under every question with answers to tap, Doodle's and the Expert's, the last row is now a field: **Your own idea…**. "None of these" is gone.

![The row with words in it, one to pick](issue-1285-writing.png)

![Several can be ticked: an answer and your own words, sent together](issue-1285-several.png)

![Answered: both stay, also after a reload](issue-1285-answered.png)

- [x] Several to pick: writing ticks the row, emptying it takes the tick off, one **Send** sends both in one message. With the real Doodle, one tick plus "I think there is more to it" got a reply that took up both.
- [x] One to pick: Enter or the row's send button sends your words. Tried on the Expert's question.
- [x] Only own words, with nothing ticked, can be sent in both kinds.
- [x] Typing "2" in the field writes a 2 and ticks nothing. The row's own number puts the cursor in it.
- [x] When sending fails, ticks and words stay.
- [x] Answering in the chat's box: three answers in different words each showed **Answered** and are still kept with their questions after a reload.
  ![Answered in the chat](issue-1285-chat-answered.png)
- [x] "What do you mean by coming back?" and a change of subject left the question open.
- [x] Drawings show their notes and no Doodle button, on the board and opened large.
  ![A card opened large](issue-1285-large.png)
  Before: ![The board before](issue-1285-before-board.png)

**Choices I made**
- With several to pick, Enter in the field sends everything, like Send. Shift+Enter makes a new line.
- The helps under a question ("What do you mean?") never fold it.
- A question answered in the chat has no **Change**, as before.

**What to watch**
- Whether a question stays open now depends on Doodle saying so. If Doodle forgets after you ask something back in your own words, the question folds as answered with those words.
- If Kobble restarts while Doodle is replying to your words, that question stays open.
- Words typed while Doodle is busy, which cannot join its answer, may fold the open question before Doodle has replied to them.

**Not tried:** Italian and German on screen, and speaking by voice.

**Left in the demo project:** the talk in the exploration about guests' orders (X-3), with one remembered note about the delivery day. By a wrong click I also asked the Expert once about a drawing on the Board gallery.

**For the pull request:** a question's saved answer can now hold the words, the core's sketch settings lose `hidden`, and nobody has anything to change by hand.
