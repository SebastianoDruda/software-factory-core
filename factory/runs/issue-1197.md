# Doodle says when a card already covers the idea

**Waiting: the built page's check cannot pass on this computer right now**

It fails on "the microphone: its worklet hands over no sound". A bare page with none of Kobble's code, given only a pretend microphone, never gets it either: with Chrome 159 and with the test browser Chromium 143. This card changes nothing about the microphone or the check. The check passed on this card earlier today.

**What is different**

- Before it draws or asks anything, Doodle looks at the team's cards. If one covers the idea, it names the card and what is missing, then asks how to go on.
- An idea explored from Signals brings along the card Sieve had found. Doodle reads it and names it in its first answer.
- The talk shows the step "Looked at the team's cards", in English, Italian and German.

![From Signals: the covering card is named first](issue-1197-signal.png)
![Covered in full](issue-1197-full.png)
![Partly covered, with a near card in passing](issue-1197-partly.png)
![Somebody says there is already a ticket](issue-1197-said-later.png)
![A finished card that claims to have done exactly this](issue-1197-finished.png)

**One change from the plan:** Doodle reads the cards with a built-in tool, not the two `software-factory card` commands. From reading the code, a Codex session of Doodle's has no network, so the commands could not reach GitHub there.

**Tried with the real AI**, in the copy's demo project with made-up cards

- [x] An idea a card covers fully: the card is named before any drawing or plan
- [x] Covered in part: the card and the missing piece are named
- [x] Only near: named in one sentence
  It did so in both talks on the newer main (#914 beside bank transfer, #915 beside catalogue search). An earlier run missed one near card, so it may not happen every time.
- [x] No card: none invented, nothing said about cards
- [x] From a signal whose group has a card: named in the first answer
- [x] "There is already a ticket for this": found a card made a minute earlier and named it
- [x] A finished card: #43 (Done) was named. Doodle also said it found no search box in the code, and asked whether to build it.
- [ ] With Codex
  Not tried: Codex is not signed in for the copy. The tool is served the same way as Doodle's other tools.

The full, from-Signals, no-card and said-later talks were run before later merges of main.

**How long the look takes:** about 5 seconds on this project's real GitHub board. This is estimated: the `card list` command took 14 s, of which about 8.5 s was starting the command. On the demo's local board it is instant. First answers with a question and no drawing took about half a minute. I did not time them without the look.

**What I'm unsure about**

- The AI varies. One earlier run said "on your board" with no card number.
- One earlier first turn stopped with "The conversation was closed", with many talks running at once. "Try again" worked. I did not find the cause.
- A team with its own `factory/doodle/SKILL.md` gets the tool but not the new lines.
- An older Kobble refuses an `exploration.json` that holds the new field `foundCard`.

**Left in the demo project:** made-up explorations from the tries. The builder was not switched on. The made-up board stood in for GitHub.
