# #1160 Kobble writes down what it does and why, and what Bolt builds does too

## What is different

- **You can ask.** Sprocket answers "why did Kobble restart?" and "what happened to #48?" from Kobble's log, with the times. `software-factory log` shows the lines, by project, card or time.
- **A card that was cut off says so**, when and by what, on its page and in History.
- **When Kobble ends without a word**, the next start says so. In Kobble's own repository it also comes into Signals.
- **What Bolt builds logs too:** one line each in Bolt's and Mimic's pages, a logger named in each kit (pino; NestJS keeps its own) and in the web and phone starters.
- **Existing projects** only get a suggestion with their upgrade. No check starts failing.

![A card that was cut off](issue-1160-card-cut-off.png)
![Sprocket answering from the log](issue-1160-sprocket.png)
![History with the cut-off line](issue-1160-history.png)

## What was checked

- [x] The 27 Dec case played again, with Kobble's own logging functions (not a real update). A fresh reader (a small AI that saw only the log) named what restarted Kobble, why, and both cards it cut off.
  ```
  13:05:36Z Kobble is starting again: The update of website installed Kobble 0.16.9 (running 0.16.8)
  13:12:17Z Card cut off (shop #1123 implement): The update of website installed Kobble 0.16.9 (running 0.16.8) [cut off]
  ```
- [ ] Sprocket, with the real AI, on that same case. It was tried on real cut-offs in the copy (Kobble stopped), not on a restart for a new version.
- [x] Each kind of event has a test that makes it happen. Tests cover secrets, `kill -9` in a build, and a log that cannot be written.
- [x] A day stays small: a line is about 165 bytes, so five builds are some 50 KB. Days older than 30 go, with limits of 10 MB a day and 50 MB in all.
- [x] With the real AI, a nightly job built in a fresh NestJS and a fresh SvelteKit project (the two kits with a server) leaves useful lines: ids and error codes, no addresses.
- [x] All tests, types, lint, format and the docs checks pass.

## Found and fixed on the way

- When the window Kobble writes to had gone, each line raised "write EPIPE", which was logged, which wrote again. Fixed, with a test.
- A failed AI turn only said "Its turn failed". It now adds the first line of the error.

## What I'm unsure about

- The first line of a Claude error goes into the log. Keys and addresses are blanked, but it is text Kobble did not write.
- 82 places that pass over an error without a word are listed in `eslint-suppressions.json`, not all corrected. The list can only get shorter.
- The new cut-off line is on the card's panel, not on board cards, so the Board gallery has no new case.
- The team could add example settings files (`.env.example`) for Kobble's server and page.
- Stand-ins were used in the copy: the made-up board and its cards.
