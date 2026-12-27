# #1160 Kobble writes down what it does and why, and what Bolt builds does too

## What is different

- **You can ask.** Sprocket answers "why did Kobble restart?" from Kobble's log, with the times. `software-factory log` shows the lines, by project, card or time.
- **A card that was cut off says so**, when and by what, on its page and in History.
- **When Kobble ends without a word**, the next start says so. In Kobble's own repository it also comes into Signals.
- **What Bolt builds logs too:** one line each in Bolt's and Mimic's pages, and a logger in each kit.
- **Existing projects** only get a suggestion with their upgrade.

The 27 December case, asked to Sprocket:

![Sprocket says why Kobble restarted and what it cut off](issue-1160-sprocket.png)

A build cut off by restarting this copy's Kobble:

![The card says when it was cut off and why](issue-1160-card-cut-off.png)
![History says the same](issue-1160-history.png)

## What was tried

- [x] The 27 December case: Sprocket, with the real AI, said what restarted Kobble, why, and which two cards it cut off
  The log lines were written by Kobble's own logging functions, not by a real update. Sprocket named the update of "website" (0.16.9 over 0.16.8), cards #1123 and #1149, and the times.

- [x] A real build cut off: the card, History, the log and Sprocket agree
  I started a small card (#921) with Bolt and restarted the server mid-build. The restart was logged as "ended without saying why", and Sprocket said it did not know why rather than guessing.

- [x] `software-factory log` by card, project and time, and its answers to wrong input
  `--card abc`, `--since yesterday` and `--lines 0` each say what is expected.

- [x] No keys or email addresses in the log of this copy

- [x] What Bolt wrote for a nightly job (NestJS and SvelteKit) logs ids and error codes, no addresses
  I read the code left from Build's run. I did not run it again.

- [ ] The same lines in a service's log (`journalctl`), and the network key left out of it
  This copy has no service. Run Kobble as a service, restart it, and read `journalctl`: plain lines, and no "On your iPad or phone" line.

## Fixed while trying

- `software-factory log --project Acme` (the name Kobble shows) left out that project's lines, because the log uses the folder's name. It now takes either.

## Worth knowing

- A cut-off card with Bolt off still reads "Building" above the new "Cut off" line.
- "Agent session begun" lines do not say which kobold the conversation was for.
- If Kobble is forced to stop (a second stop signal, such as Ctrl+C twice), the log may say it ended without saying why.
- The first line of a Claude error goes into the log. Keys and addresses are blanked, but it is text Kobble did not write.
- 82 places that pass over an error without a word are listed in `eslint-suppressions.json`, not corrected. The list can only get shorter.
- Stand-ins: the board and its cards were made up. The AI was the real one.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
