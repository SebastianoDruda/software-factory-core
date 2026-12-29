# A broken Codex is now told as "does not run"

With Codex chosen and a `codex` that ends right after starting, chats said "update Codex". They now say that Codex does not run, what to do, and what it printed (or its exit code). "Update Codex" stays for a setting Codex really does not know.

Before the fix (from Build):

![Sprocket telling to update a Codex that only crashed](issue-1437-before.png)

Now:

![Sprocket saying Codex does not run](issue-1437-sprocket.png)

- [x] A Codex that prints an error and ends is told as not running

  Seen in Sprocket, with a stand-in program in Codex's place. Pressing Enter twice sent the question once.
- [x] A Codex that ends without printing anything says so with its exit code

  Seen in Doodle: "It ended with exit code 0."
- [x] A broken Codex whose output holds "auth" is still told as not running

  Seen in Sprocket with "auth token cache is corrupt": no "not signed in".
- [x] A setting Codex does not know still says "update Codex"

  Here the stand-in refused only the strict start and passed everything else to the real Codex 0.180.0. The message was also still there after reloading.

  ![Sprocket asking to update Codex for an unknown setting](issue-1437-old-setting.png)
- [x] A repaired Codex answers again without restarting Kobble, and a real conversation works

  One question to the real Codex on GPT-6-Luna, with "Try again" in the same chat.

  ![The real Codex answering after the stand-in was taken away](issue-1437-repaired.png)

**For a company:** nothing to do. The core's published API gains `CODEX_DOES_NOT_RUN` and `CODEX_UNKNOWN_SETTING`.

**Found beside it, each with its own card:**
- Settings, AI models still asks you to sign in to a Codex that does not run (#1480).
- A signed-in Codex is shown there as not signed in (#1475).
- A Codex answer made of several messages runs them together, as in "place.You're" above (#1481).

This card is a bug.
