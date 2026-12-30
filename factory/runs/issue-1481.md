# Codex answers start each message as a paragraph of its own

With Codex, an answer made of several messages now shows a blank line between them, while it is written and when it is finished. It works the same for everything that runs on Codex. Answers saved before stay as they are.

**Before**, as seen in the running product before anything was changed:

![Sprocket's answer with two messages run together](issue-1481-before.png)

**After**, the same question:

![The same answer with each message in its own paragraph](issue-1481-after.png)

- [x] The fault happens in the running product
  Sprocket on Codex (codex-cli 0.180.0, GPT-6.2-Sol) answered "…count the cards in To do.There are **2 cards**…".
- [x] Each message is a paragraph of its own
  Asked again after the fix: "…count the cards in To do." and then, after a blank line, "There are 2 cards in To do on the Factory board."
- [x] Nothing is broken apart inside a message, and an empty message adds no gap
  A new test with the pretend Codex failed before the fix and passes now.

The cause was as the plan said. Codex names the message of each piece (`itemId`), and the fix uses that. The check ran two Sprocket talks on your Codex account, in the demo project, where Sprocket is now set to Codex.
