# Your own idea is an answer, and drawings lose the Doodle button

Under every question with answers to tap, Doodle's and the Expert's, the last row is now a field: **Your own idea…**. "None of these" is gone.

I tried it with the real Doodle and Expert, in a new exploration, "Pick-up reminder". I found one fault, fixed it and checked the fix.

![Several can be ticked: an answer and your own words](issue-1285-several.png)

![One to pick: your words, ready to send](issue-1285-writing.png)

- [x] Several to pick: writing ticks the row, emptying it takes the tick off, and one **Send** sends both as one message
  Doodle's reply took up both, the email and "2 reminders is plenty".
- [x] One to pick: Enter sends your words, and pressing it twice sends them once
  The row's number puts the cursor in it, and Shift+Enter makes a new line.
  ![Answered, still so after a reload](issue-1285-answered.png)
- [x] Typing "2" in the field writes a 2 and ticks nothing
- [x] When sending fails, the words stay
- [x] Answering in the chat's box shows **Answered** with your words, also after a reload
  Tried in three ways, one in German, under Doodle's and under the Expert's question.
  ![Answered in the chat](issue-1285-chat-answered.png)
- [x] Asking back keeps the question open
  Both a typed "what would the list of waiting orders even be?" and the **What do you mean?** button.
- [x] Fixed: after Stop, asking back no longer marks the question answered with the stopped words
  If Doodle's reply to typed words failed or was stopped, the next **What do you mean?** filled those words in as the answer. It now stays open. A test covers it, and all checks passed after the fix.
- [x] Drawings show their notes and no Doodle button, on the board and opened large
  ![A drawing opened large](issue-1285-large.png)
- [x] German on a narrow window, and Italian
  Long words make the row grow.
  ![German, narrow window](issue-1285-german.png)
- [ ] Speaking an answer by voice
  Not tried: there is no microphone here. Start a call on a question and say a number or your own idea.

**Choices made while building**
- With several to pick, Enter in the field sends everything, like Send.
- A question answered in the chat has no **Change**.

**Worth knowing**
- Whether a question stays open after you type depends on Doodle saying so. If Doodle forgets when you ask something back, it shows as answered.
- Closing the chat drops what you typed in the field, as it does in the chat's box.
- If Kobble restarts while Doodle is replying to your words, that question stays open.

**For the pull request:** a question's saved answer can now hold the words, and the core's sketch settings lose `hidden`. Nobody has anything to change by hand.

**Left in the demo project:** the exploration "Pick-up reminder", and an earlier talk in the one about guests' orders.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fplanning%22%2C%22setUp%22%3A%22an%20exploration%20with%20the%20idea%20%5C%22Customers%20forget%20they%20ordered%20and%20don't%20pick%20their%20order%20up.%20Remind%20them.%5C%22%22%7D -->
