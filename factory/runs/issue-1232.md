## A server an agent leaves running now stops with its session

An agent's background server no longer stays behind. It stops when the agent's session closes, when Kobble stops, or, after a crash, at the next start. Kobble's log says what was stopped and why.

**Seen first, in this copy's product:** I asked Sprocket to start `python3 -m http.server` in the background. It still answered after Kobble had been restarted. Each command Claude Code runs gets a process group of its own, so closing Claude Code's group missed it (your guess was right). A server Doodle started died with the restart, because Doodle's separate shell already ends with Kobble.

![The test request to Sprocket, who started the server](issue-1232-sprocket.png)

**How it works:** every agent session gets a mark (`KOBBLE_AGENT_SESSION`) that everything it starts inherits. What carries the mark is stopped.

**What turned out differently from the plan**
- On Linux, Claude's separate shell hands the mark on too, so nothing extra was needed there.
- I did not add the macOS fallback (noting process groups while a session is open). I had no Mac to see whether it is needed.
- With the real Codex on Linux, under Kobble's limits, a program a command started in the background was already gone when the command ended. So the problem may not happen with Codex there at all. The mark is a safety net for it.

**What you will notice**
- In a chat, a server also stops if you press Stop on the answer, or if the chat restarts with other settings.
- With Codex, anything still running stops after each answer.
- A helper that an agent's command started, such as a build tool's background service, stops too and starts again when needed.

- [x] A server started in the background, with its starter already gone, is stopped when the session closes, and its port is free
  Tests with a stand-in agent.
- [x] A program in the same folder that no agent started keeps running, and so does another open session's server
  Same test.
- [x] Kobble stopping takes the server with it
  With real Claude Code and a Kobble of my own: the server answered while the chat was open and was gone once `stop()` returned. The log said "2 stopped: timeout, python3".
- [x] What a Kobble that was killed left is stopped at the next start
  Test, and seen in the running product.
- [x] A server left in Claude's separate shell ends with the session
  Test on this computer. The session's end was triggered by the test, not by a real chat.
- [~] Codex gets the same mark and stop
  Tested with a stand-in Codex. Two short turns with the real Codex (0.180.0, `gpt-6.2-sol`) left nothing running, but nothing had run long enough to show whether its commands carry the mark.
- [~] macOS
  The reading of `ps` output is tested with made-up lines. Nothing ran on a Mac. macOS may hide the mark of its own system programs, and those would be missed.
- [ ] A chat closing by itself after 15 minutes
  Not waited for. It closes the session the same way the tested stops do.

**Checked again after bringing in the latest main:** the mark's tests and the separate shell's tests pass.

**Also noticed:** the restart button for this copy's products sometimes ended Kobble before it had finished stopping (no "stopped" line in its log). What the agents had left was then stopped at the next start.

**If you embed Kobble:** nothing to do. The core now also exports `clearDeadSessions`, `sessionsSwept` and `SESSION_MARK`.
