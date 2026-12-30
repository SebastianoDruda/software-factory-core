# A picture changed before sending an idea again is no longer lost

Sending again now makes a new idea when the words **or the pictures** changed. Sent again unchanged, it is still one idea.

I tried it in the running Planning page. In the test browser, the server took the idea but the answer was cut off. I sent red and green pictures, took one off, sent twice, then swapped the other for a blue one and double-clicked Send.

The box before the last send:

![The box holds only the blue picture, under it the note that it was not sent](issue-1460-swap-box.png)

The idea that opened:

![The opened idea holds the blue picture](issue-1460-swap-opened.png)

Before the fix (seen by Build, red sent first and blue added), the opened idea had only the red one:

![Before: the opened idea has only the first picture](issue-1460-before-opened.png)

- [x] The bug was made to happen in the running product before the fix

  Build's observation, which I did not repeat: both sends carried the same mark, the second held 2 pictures, and the opened idea showed 1.

- [x] A picture added, removed or swapped before sending again is in the idea that opens

  I opened all three ideas again afterwards. The first holds red and green, the second (one taken off) only green, the third (swapped) only blue. Pasted and dropped pictures also gave a new send, as did one added while a send was still on its way.

- [x] Sent again unchanged, it is still one idea

  The server answered with the same idea. A double click on Send, and Enter twice, sent only once. Taking a picture off and putting the very same back, or typing a letter and deleting it, kept the send the same.

- [x] Words changed still make a new idea

  Seen by the new test only. I did not change words between two sends by hand.

## Good to know

- If an earlier send did arrive, its idea stays in the list beside the new one, as the plan said. My try left three such ideas for one wish.
- The server is unchanged. The Planning page's document now says the rule.
- Trying it used the real Claude: a few short Doodle turns in the demo project.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fplanning%22%2C%22setUp%22%3A%22%22%7D -->
