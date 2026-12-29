# A ticket you take back stays on Signals

Taking a bug back from Bolt could make it disappear from Signals for good. Signals went by an older reading of the board that still had the card waiting for Bolt, and counted the bug as fixed. It now asks the card where it is before doing that.

In the demo, after **Let Bolt fix it**, a double click on **Take back**, more than a minute's wait and a reload, the ticket is still there:

![Signals after taking the bug back, with it under Planned, waiting for you](issue-1372-after.png)

- [x] A ticket you take back shows on Signals again and stays

  Works. I made the bug "The basket button says Chekout", let Sieve and Doodle sort and plan it, and handed it to Bolt with the builder off. I waited until Signals had counted it as fixed, then took it back. It returned, and was still there after the next checks and a reload. I did it twice.

  To try it: on Signals, press **Let Bolt fix it**, wait a couple of minutes, open **Passed on and finished** and press **Take back**.

- [x] A card that really is waiting for Bolt still counts as fixed

  Seen while the bug was with Bolt.

- [x] The test for this passes: a card taken back while the old reading still says To do keeps its signal; one that can't be asked waits for the next check

- [ ] Not tried on a GitHub board

  The demo keeps its board on this computer. The test imitates GitHub's older reading.

**Good to know**

- Build reports that it made the ticket vanish this way before changing the code. I did not run the old code again.
- A ticket that already vanished this way does **not** come back by itself. The records can't tell it apart from one that is rightly fixed.
- A double click on **Take back** works, but then says "There is nothing to take back." This was not changed here; it has its own card, #1455.
- The demo project's real Claude sorted and planned. I left the test card #921 in its Backlog; the builder stayed off.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
