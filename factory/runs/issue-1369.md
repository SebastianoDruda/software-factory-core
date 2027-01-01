# Signals says when bugs wait for Bolt

The line on top of Signals now says **"Sieve is trying out a bug"** only while a try-out runs. When bugs only wait their turn, it says **"2 bugs wait until Bolt is free"**, Sieve's eyes are closed and nothing moves. When Sieve tries bugs out has not changed.

![While Bolt built a card: two bugs wait, Sieve sleeps](issue-1369-waiting.png)

![After Bolt finished: Sieve is awake and names the bug it tries](issue-1369-trying.png)

I tried it in the demo project with the real Claude: Sieve sorted the signals, Bolt built two small cards, and I asked for try-outs while it built.

- [x] While a card was being built, the line said how many bugs wait (1, then 2), and nothing in it moved
    It stayed so after a reload, and fits a narrow window.
- [x] Once Bolt was free, it said Sieve is trying out a bug, with that bug's title
- [x] A bug's own row and open view say "Waiting its turn" apart from trying
- [x] The words in English, German and Italian
    ![German, on a narrow window](issue-1369-german.png)
- [x] Waiting while something else is at work
    Not staged in the browser. The new server tests pass: sorting, planning and sending come first, and a running try-out comes before waiting ones.
- [~] Stop stays and does what it did before
    The button is there. For try-outs I had asked for by hand, pressing it twice did nothing: the line still said "2 bugs wait". This is older than the card and is #1375. A bug's own "Stop trying it out" works, after a few seconds. I did not press Stop on try-outs that Signals had started by itself.

**Worth knowing**

- From reading the code: after **Stop**, the bug that is next in line can still be counted for up to 15 seconds. The same delay can show after Bolt finishes.
- While bugs wait, the line replaces "new signals" and **Start now**, as "trying out" did before. With Bolt busy for hours, that button is gone for hours.
- The kobolds in the sidebar say Sieve is **Resting** while it tries out a bug. That is older than this card: #1377.
- I did not see the queue get stuck: the demo's builds are quick.

**Left in the demo project:** two small README cards (#921, #926) in Review, the cards Sieve made while sorting, and "Sort and plan" and Bolt switched off.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
