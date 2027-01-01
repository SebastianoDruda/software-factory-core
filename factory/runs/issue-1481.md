# Codex answers start each message as a paragraph of its own

With Codex, an answer made of several messages now shows a blank line between them, while it is being written and when it is finished. The change is in the one place all Codex answers pass through. Answers saved before stay as they are.

**Before**, as Build saw it in the running product before changing anything:

![Sprocket's answer with two messages run together](issue-1481-before.png)

**After**, the same question:

![The same answer with each message in its own paragraph](issue-1481-after.png)

A longer answer I asked for myself, with work between the messages, opened again after a reload on a phone-sized screen:

![Sprocket's saved answer on a narrow screen, each message in its own paragraph](issue-1481-phone.png)

- [x] Each message is a paragraph of its own, while it is written
  Sprocket on Codex (GPT-6.2-Sol), one new talk: each new message began on a new paragraph as the words came in.
- [x] The finished answer keeps the paragraphs, also after a reload
  Reloaded at phone width and opened the talk again: the same paragraphs.
- [x] Nothing is broken apart inside a message, and an empty message adds no gap
  No word or sentence was split in the live answer. The empty message is covered by the new test with the pretend Codex; the Codex tests pass (7 of 7).

I tried this in Sprocket only. Doodle and the other kobolds get their Codex text from the same place, but I did not run them.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsettings%22%2C%22setUp%22%3A%22%22%7D -->
