# Doodle says when a card already covers the idea

**Works.** Before its first question, Doodle looks at the team's cards and names the one that covers the idea. I tried two talks again with the real AI on the newest version, on the built page.

**What is different**

- Before it asks anything, Doodle looks at the team's cards. If one covers the idea, it names the card, where it stands and what is missing.
- An idea explored from Signals brings along the card Sieve had found.
- The talk shows the step "Looked at the team's cards", in English, Italian and German.

![An idea #49 already covers: Doodle asks whether to add the missing case or drop it](issue-1197-full.png)
![From Signals: Sieve had found #910, and Doodle names it in its first answer](issue-1197-signal.png)
![Partly covered, with a near card in passing](issue-1197-partly.png)

**Two things to know**

- **From Signals, Doodle did not ask "drop it, or go on?".** It named #910, said it would carry on, and asked a design question instead. #910 is a made-up card with no real content, which may be why.
- **The look comes first, but the card is not always named before anything else happens.** In both talks Doodle had noted a one-line goal in the plan before its answer showed. From Signals it had also drawn a picture.

**One change from the plan:** Doodle reads the cards with a built-in tool, not the two `software-factory card` commands. From reading the code, a Codex session of Doodle's has no network, so the commands could not reach GitHub there.

**Tried with the real AI**, in the copy's demo project with made-up cards

- [x] An idea a card covers fully: the card is named and Doodle asks how to go on
  "#49 (To do) already plans a greyed-out “Sold out” button. What should we do here?" Answers: add the basket case (suggested), or drop this one.
- [x] From a signal whose group has a card: named in the first answer
  A new message about bank transfer. Sieve found #910, and Doodle named #910 and the near card #914.
- [x] Covered in part: the card and the missing piece are named
- [x] Only near: named in one sentence
  An earlier run missed one near card, so it may not happen every time.
- [x] No card: none invented, nothing said about cards
- [x] "There is already a ticket for this": found a card made a minute earlier and named it
- [x] A finished card: #43 (Done) was named
- [ ] With Codex
  Not tried: Codex is not signed in for the copy. The tool is served the same way as Doodle's other tools.

Only the first two were run again today on the newest version. The others are from earlier runs, some before later changes to Doodle on main.

**How long the look takes:** about 5 seconds on this project's real GitHub board. This is an estimate: `card list` took 14 s, of which about 8.5 s was starting the command. On the demo's local board it is instant.

**Also**

- A team with its own `factory/doodle/SKILL.md` gets the tool but not the new lines.
- An older Kobble refuses an `exploration.json` that holds the new field `foundCard`.
- One earlier first turn stopped with "The conversation was closed". "Try again" worked. I did not find the cause.

**Left in the demo project:** the made-up explorations (today's are "Pay by bank transfer" and "Sold out stays out of the basket"), one signal and its card #925. The builder was not switched on. The made-up board stood in for GitHub.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fplanning%22%2C%22setUp%22%3A%22an%20exploration%20with%20the%20idea%20%5C%22Stop%20people%20from%20putting%20things%20in%20the%20basket%20that%20are%20sold%20out.%5C%22%20real%20AI%22%7D -->
