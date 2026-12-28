# Doodle says when a card already covers the idea

**What is different**

- Before it draws or asks anything, Doodle looks at the team's cards. If one covers the idea, it names the card and what is missing, then asks: drop this one, or go on with the rest.
- An idea explored from Signals brings along the card Sieve had found. Doodle reads it and names it in its first answer.
- The talk shows the step "Looked at the team's cards", in English, Italian and German.

![From Signals: the covering card is named first](issue-1197-signal.png)
![Covered in full](issue-1197-full.png)
![Partly covered, with a near card in passing](issue-1197-partly.png)
![Somebody says there is already a ticket](issue-1197-said-later.png)

**One change from the plan:** Doodle reads the cards with a built-in tool, not the two `software-factory card` commands. From reading the code, a Codex session of Doodle's has no network, so the commands could not reach GitHub there.

**Tried with the real AI**, in the copy's demo project with made-up cards

- [x] An idea a card covers fully: the card is named before any drawing or plan
- [x] Covered in part: the card and the missing piece are named
- [ ] Only near: named in one sentence
  It did not always happen. With the final wording it named a gift wrapping card in passing, but not the delivery mail card on an idea about changing the address from that mail.
- [x] No card: none invented, nothing said about cards
- [x] From a signal whose group has a card: named in the first answer
- [x] "There is already a ticket for this": found a card made a minute earlier and named it (tried before the last change to the guide's wording)
- [ ] With Codex
  Not run. The tool is served the same way as Doodle's other tools.

**How long the look takes:** about 5 seconds on this project's real GitHub board (estimated: the `card list` command took 14 s, of which about 8.5 s was starting the command). On the demo's local board it is instant. First answers with a question and no drawing took 28 to 42 seconds, on a very busy computer. I did not time them without the look.

**What I'm unsure about**

- Main has changed how Doodle talks since the card was started (#1202 and #1177). After bringing those in, I repeated the full and the partly covered case with the real AI: both named the card with its column, what was missing, and a near card in passing. The other ticks are from before. The newest main (Kobble 0.16.12, moved docs) came in after that; the real AI was not run again.
- The AI varies. The column, as in "#48 (To do)", was often left out until the last wording. One run said "on your board" with no number. The last full, partial and signal runs gave number and column.
- A finished card (named only when it did exactly this) was not tried.
- One first turn stopped with "The conversation was closed", with many talks running at once. "Try again" worked. I did not find the cause.
- A team with its own `factory/doodle/SKILL.md` gets the tool but not the new lines.
- An older Kobble refuses an `exploration.json` that holds the new field `foundCard`.

**Checks on the newest main:** types, lint, the docs checks, the tests near the change and the built page's check pass. All tests run next. The full run last passed before the last three merges.

Two faults I had fixed on the way (the built page's check with Chrome 159, and `demo:case` behind a linked folder) were fixed on main meanwhile, so the card now takes main's version.

**Left in the demo project:** made-up card #921 and explorations X-7 and X-8. The builder was not switched on, and the real AI is switched off again. The made-up board stood in for GitHub.
