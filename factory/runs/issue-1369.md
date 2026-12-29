# Signals says when bugs wait for Bolt

The line on top of Signals says **"Sieve is trying out a bug"** only while a try-out runs. When bugs only wait their turn, it says **"2 bugs wait until Bolt is free"**. Sieve rests, nothing moves, and **Stop** is still there. When Sieve tries bugs out has not changed.

![While Bolt builds: two bugs wait, Sieve rests](issue-1369-waiting.png)

![Once Bolt is free: the try-out that runs, with its title](issue-1369-trying.png)

- [x] While a card was being built, the line said how many bugs wait, and nothing in it moved
- [x] Once Bolt was free, it said Sieve is trying out a bug, with that bug's title
- [x] Only waiting (one and many), one running with others waiting, none, and waiting while something is planned
    Server tests. They also cover sorting and sending coming first.
- [~] Words in English, German and Italian
    Seen on the page in English only. The language test checks that German and Italian have every form.

**Worth knowing**

- **Stop does nothing for a try-out you started by hand.** It only ends the ones Signals started itself. This was so before, and the card said to keep Stop as it is, so it is now its own card: #1375.
- While bugs wait, the line takes the place of "new signals" and its button, as "trying out" did before. With Bolt busy for hours, that is hours without the button.
- After Bolt finishes, the line can say "wait until Bolt is free" for up to 15 more seconds, until Sieve looks again.
- I did not see the queue get stuck: the demo's card was quick.

**What I did in the demo project**

The real Claude built one small card (#921, a line in the README) and started the try-outs, which I stopped. I wrote the two waiting bug tickets into the demo's records by hand instead of having Sieve sort them. I moved cards #46 to #49 to Backlog, turned "Sort and plan" off, and switched Bolt off again.
