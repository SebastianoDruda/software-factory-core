## A server an agent leaves running now stops with its session

Before, a server an agent started in the background kept running and kept its port. Now it stops when the chat or job ends, when Kobble stops, or, after a crash, at the next start. Kobble's log says what was stopped and why.

I tried it in this copy's product with the real Claude: I asked Sprocket three times to start a small test server, then ended the chat in three different ways. The server was gone every time.

![Sprocket has started a test server; it answered for the 15 minutes the chat stayed open](issue-1232-chat.png)

- [x] A chat that closes by itself takes its server with it

  The server above answered for 15 minutes. When the chat closed for lack of messages, it stopped. The log: "Programs an agent left running were stopped … 2 stopped: timeout, python3".

- [x] Pressing Stop on an answer stops the server too

  I pressed Stop (twice) while Sprocket was still working. The server was gone a few seconds later.

- [x] Restarting Kobble takes the server with it

  I restarted Kobble with the chat open. The server was gone and the log said what was stopped.

- [x] What a Kobble that crashed left behind is stopped at the next start

  An automated test that kills a Kobble outright; I ran it. The builder also saw it in the running product.

- [x] Other programs keep running: one no agent started, and another open chat's server

  Automated test with a stand-in agent, which I ran.

- [~] Codex agents get the same

  Passes with a stand-in Codex. In the builder's short turns with the real Codex on Linux, a background program was already gone when its command ended, so the problem may not happen there at all. I did not repeat this.

- [~] It works on a Mac

  Only the reading of the Mac's program list is tested, with made-up lines. Nothing ran on a Mac. A Mac may hide the mark on some of its own system programs, and those would be missed. To try: repeat the Sprocket test on a Mac.

**What you will notice**

- A server you ask for in a chat stops after 15 quiet minutes. Sprocket does not say so when it starts one. To keep a product running, use **Try it**.
- With Codex, anything still running stops after each answer.
- A helper that an agent's command started, such as a build tool's background service, stops too and starts again when needed.
- On Windows nothing is stopped, as before.

**How it works:** every agent session gets a mark that everything it starts inherits. What carries the mark is stopped. The plan's extra Mac safeguard (also noting process groups) was not built, as there was no Mac to show whether it is needed.

**If you embed Kobble:** nothing to do.

<!-- software-factory:try-it %7B%22open%22%3A%22%2F%22%2C%22setUp%22%3A%22%22%7D -->
