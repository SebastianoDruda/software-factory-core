# Stuck cards show also with Bolt switched off

With Bolt off, the Factory page, Home's "needs you" and `software-factory kobble board` now list the stuck cards, and you can answer them. The card goes to To do, and Bolt starts it once he is on again. Nothing is built and no card moves while he is off.

![The Factory page with Bolt off: the Stuck bar lists the waiting cards](issue-1280-off.png)

- [x] With Bolt off from the start, stuck cards in Backlog are listed with their question
  Seen in this copy's app after a restart, with the demo's made-up board: 11 cards.
- [x] Answered with Bolt off, the card is in To do and leaves the list
  Answered #53 of the demo project on the page: it moved to To do, 10 cards were left, and nothing started.
- [x] A card that gets stuck after Bolt was switched off is listed at the next reading
  Checked by a test, not by switching Bolt off during a real build.
- [x] A stuck card closed or moved to To do elsewhere leaves the list while Bolt is off
  Checked by a test.
- [x] Home and `kobble board` show the same stuck cards
  Seen in the app and the command.

Also changed: with Bolt off, a card that has not changed is now kept between readings, so GitHub is asked less. Before, Review and In progress cards were read again every time.

The real GitHub board was not tried. The demo's board on this computer stood in.
