# A picture changed before sending an idea again is no longer lost

Sending again now makes a new idea when the words **or the pictures** changed. Sent again unchanged, it is still one idea.

I made it happen in the running product first, as you asked. The connection was cut in the test browser just after the server had taken the idea. A blue picture was then added and Send pressed again.

Before: the first idea opened, with only the red picture.

![Before: the opened idea has only the first picture](issue-1460-before-opened.png)

After: the idea that opens has both.

![After: the opened idea has both pictures](issue-1460-after-opened.png)

- [x] Seen before the fix: both sends carried the same mark, the second held 2 pictures, the opened idea showed 1
- [x] After the fix, with a picture added: a new mark, and the opened idea shows 2
- [x] After the fix, sent again unchanged: the same mark, one idea
- [x] A new test on the real box: unchanged, added, swapped, removed, words changed. Without the fix it fails at "added"; it stops there, so the swapped and removed rows were not seen failing on their own
- [x] The server's test has one more case: a new mark with another picture opens a new idea with that picture
- [x] Lint, format, types and the tests near the change

## Good to know

- As the plan said, if the first send did arrive, its idea stays in the list beside the new one.
- The server is unchanged. The Planning page's document now says the rule.
- Trying it used the real Claude: a few short Doodle turns in the demo project, which now has four extra ideas (X-7 to X-10).
