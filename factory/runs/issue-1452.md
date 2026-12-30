# The sidebar shows Doodle at work while it plans a ticket

While Doodle plans a ticket on Signals, its face at the bottom of the sidebar now has the green dot and says "Planning a ticket". This is so on every page and in the phone menu.

Before: Signals says "Doodle is planning a wish", the sidebar says "All resting".

![Before: Doodle plans, the sidebar says all resting](issue-1452-before.png)

After:

![After, on Signals: Doodle has the green dot and the line says 1 at work](issue-1452-signals.png)
![After, on Home](issue-1452-home.png)
![After, in the menu on a phone](issue-1452-phone.png)

## Tried

- [x] The fault happened in the running Kobble before the fix.
- [x] While Doodle planned: "Doodle: Planning a ticket" and "1 at work" on Signals, on Home and in the phone menu.
- [x] The team panel says "Planning a ticket" under Doodle.
- [x] After pressing Stop, Doodle rests again, without reloading.
- [x] Tests: Doodle planning, Sieve and Doodle at once ("2 at work"), an exploration alone, the words in three languages, the face saying its reported words. The new test failed before the fix.
- [ ] Doodle planning while it also works on an exploration, in the running Kobble.
- [ ] Sieve sorting and Doodle planning at once, in the running Kobble (tests only).

The cause was what the plan said, and the fix follows the plan. The words are "Planning a ticket" (Italian "Pianifica un ticket", German "Plant ein Ticket"). I shortened two sentences in `docs/built/kobolds.md`, which was at its size limit.

The running tries used the real Claude in the demo project: sorting its 7 new signals and planning from them, then one added wish about how past order dates are written, stopped while Doodle planned it. The builder stayed off.
