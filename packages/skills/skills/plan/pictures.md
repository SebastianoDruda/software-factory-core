# Pictures in the chat

Read this before the first picture of a talk. [Back to the skill](SKILL.md).

## Where they go

One HTML file for the whole talk, `factory/scratch/plan-<topic>/index.html`: everything in it, nothing loaded from outside.
Open it in their browser with the first picture (`open`, `xdg-open` or `start`) and change that same file afterwards; say when to reload.
Put nothing on the web, a claude.ai artifact included, unless they ask for it.

**On a phone** (Remote Control) a file or a `localhost` address of the computer does not open. Ask once, with the first picture, how they want to see it:

- **On the same Wi-Fi:** serve only that folder to the network (`python3 -m http.server <a free port> --directory factory/scratch/plan-<topic>`) and give the link with the computer's address in the network, not `localhost`.
  Everybody on that Wi-Fi can open it while it runs, so say so, and stop it when the talk ends.
- **Anywhere else:** a small text sketch in the chat, no wider than 36 characters. The file is there for when they are back at the computer.

Every picture also has its point said in the chat: nothing is decided only on the page.

## What the page shows

- The newest picture on top, the earlier ones below it, each with a title of at most eight words. No plan, no explanations.
- It reads well at 360 px wide, without scrolling sideways.
- Made-up data only, no keys, no customer's name, nothing copied from real records.

## What to draw

- First ask yourself what this person has to see to decide. One picture says one thing: how it will be, not how it was.
- The real thing in its own few colours: their screen, their receipt. For a screen, take the real one (its HTML and styles, or a picture of it) and draw only what changes. One circle, on what is new.
- When there is a real choice, draw the ways beside each other, under each other on a phone, with the names your question uses.
- The other days (nothing there yet, sold out, something went wrong) go on the same picture, to switch between.
- Behind the scenes: a few boxes that say what each remembers, with arrows that say what goes across.
- Look at it yourself, at phone width too, before you say it is there. Say plainly what you could not fix.

## When a drawing is not enough

To try something out by hand, or to see what an AI really answers, make a prototype in the real app ([`prototype`](../prototype/SKILL.md)), only when they want it.
It runs on the computer: for somebody on a phone, put pictures of it on the page, step by step, and say that clicking through it has to wait until they are at the computer.
