# A signed-in Codex now shows as signed in

Settings, AI models said "Sign in on this computer with codex login" although Codex was signed in. Kobble read a field (`authMode`) that Codex's answer does not have. It now reads the account Codex names.

**Before**, in the running product:

![Before: the Codex tile asks to sign in although Codex is signed in](issue-1475-before.png)

**After:**

![After: the Codex tile says Signed in on this computer](issue-1475-after.png)

- [x] The fault happened in the running product before the fix
  Codex 0.180.0, signed in with ChatGPT (`codex login status` agreed).
- [x] The cause is proven
  The real answer to `account/read` holds `account`, `userId`, `requiresOpenaiAuth`, `workspaceRouting`, and no `authMode`. Signed out (an empty `CODEX_HOME`), `account` is empty. Only field names were read.
- [x] A signed-in Codex shows "Signed in on this computer"
  Seen on Sprocket's tile with the real Codex; the other kobolds' tiles read the same answer.
- [x] A signed-out Codex is still not signed in
  The real Codex with an empty `CODEX_HOME` gives "not signed in". I did not look at that tile in the page; its words are unchanged.
- [x] A sign-in with an API key counts, though it has no email
  Tried with the pretend Codex only, in a new test that failed before the fix.

Doodle's plan held. Nothing stored changes, and no company has anything to do.

One thing I left as it is: if Codex is set up with a model provider that needs no OpenAI sign-in, it names no account, so the tile still asks to sign in. I did not try such a setup.
