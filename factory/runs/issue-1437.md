# A broken Codex is now told as "does not run"

With Codex chosen and a `codex` that ends right after starting, chats said "update Codex". They now say that Codex does not run, what to do, and what it printed (or its exit code). "Update Codex" stays for a setting Codex really does not know.

Seen before the fix, in the running product:

![Sprocket telling to update a Codex that only crashed](issue-1437-before.png)

After:

![Sprocket saying Codex does not run](issue-1437-sprocket.png)

![Doodle saying the same](issue-1437-doodle.png)

- [x] Seen first, then fixed: Sprocket and Doodle with a Codex that prints an error and ends
  A temporary stand-in program took Codex's place (`CODEX_PATH`, set by a line in the demo's start script that was not committed).
- [x] A Codex that ends without printing anything says "It ended with exit code 1."
- [x] The real Codex 0.180.0 with a made-up setting is still told to update, and a known setting passes
  Called directly, no AI asked.
- [x] A broken Codex whose output holds "auth" or "spawn … ENOENT" is still told as not running
  Tested, not seen in the chat.
- [x] A repaired Codex answers again without restarting Kobble
  Tested with made-up programs, not seen in the chat.
- [ ] A real conversation with the real Codex after the change
  Not run, to spare your Codex usage. A working Codex takes the same path as before.

**Against the plan:** the cause was as described. An ending with nothing printed gave "(Codex app-server exited (1).)" 5 times out of 5, not "stopped reading". The chat also keeps the words of the "update Codex" message, so a setting name such as one with "auth" in it is not read as "not signed in".

**For a company:** nothing to do. The core's published API gains `CODEX_DOES_NOT_RUN` and `CODEX_UNKNOWN_SETTING`.

**Found beside it:** a signed-in Codex is shown as not signed in under AI models (#1475).
