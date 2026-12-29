# Stuck cards show also with Bolt switched off

With Bolt switched off, a stuck card is now in the Stuck bar, on Home under "Needs you" and in `software-factory kobble board`. You answer it there as usual: it goes to To do, and Bolt starts it once he is on again.

![A card that got stuck while Bolt was off, listed last as "just now"](issue-1280-mimic-later.png)

I found one gap and fixed it: with Bolt off, an answered card sat in To do without "Hint sent" or your answer on it. It now shows both, as with Bolt on.

![The answered card in To do, with your answer on it](issue-1280-mimic-answered.png)

I tried it on the demo project's made-up board, which stood in for GitHub.

- [x] With Bolt off from the start, and after restarting Kobble, stuck cards are listed with their question

  11 at the start, on the Factory page and in a phone-wide window.

- [x] A card that gets stuck while Bolt is off appears at the next reading

  I made a demo card stuck by editing its file, then pressed the refresh button. No real build ran.

- [x] Answering works with Bolt off, right after a restart too

  A ready answer, my own words, "Let it try again" and "Try again". Each card went to To do and left the bar. Pressing Send twice sent the answer once.

  ![A stuck card's question in a phone-wide window](issue-1280-mimic-answering.png)

- [x] "Take it back" and "Close card" work with Bolt off

- [x] Home and `kobble board` show the same stuck cards

- [x] Nothing gets built while Bolt is off

  Bolt stayed off and no job started.

- [x] A stuck card closed or moved to To do somewhere else leaves the list

  Seen only in the automated test.

- [ ] The same on a real GitHub board

  Not tried. To check: switch Bolt off on a project with a stuck card and look at the Factory page.

Also changed: with Bolt off, a card that hasn't changed isn't read from GitHub again each time.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
