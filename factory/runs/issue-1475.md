# A signed-in Codex now shows as signed in

Settings, AI models said "Sign in on this computer with codex login" although Codex was signed in. Kobble read a field (`authMode`) that Codex's answer does not have. It now reads the account Codex names.

**Before**, in the running product:

![Before: the Codex tile asks to sign in although Codex is signed in](issue-1475-before.png)

**After:**

![After: the Codex tile says Signed in on this computer](issue-1475-after.png)

- [x] The fault happened in the running product before the fix
  Seen by Build: Codex 0.180.0, signed in with ChatGPT. The picture above is its proof.
- [x] A signed-in Codex shows "Signed in on this computer"
  Seen with the real Codex on the tiles of all six kobolds. I picked Codex for Sprocket, saved and reloaded: it stayed picked, with Codex's models under it. I then set it back to Claude Code.
- [x] A signed-out Codex is still not signed in
  Tried with the real Codex and an empty `CODEX_HOME`: the server says "not signed in". I did not open the page in that state. The tile's words for it are unchanged, the ones in the "Before" picture. Your own sign-in was not touched.
- [x] A sign-in with an API key counts, though it has no email
  Tried with the real Codex and a made-up key in a throwaway folder: signed in, no email. No request was made with the key.

Nothing stored changes, and no company has anything to do.

Left as it is (from Build, not tried): if Codex is set up with a model provider that needs no OpenAI sign-in, it names no account, so the tile would still ask to sign in.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsettings%2Fai-models%22%2C%22setUp%22%3A%22%22%7D -->
