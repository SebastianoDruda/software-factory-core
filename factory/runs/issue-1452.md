# The sidebar shows Doodle at work while it plans a ticket

While Doodle plans a ticket on Signals, its face at the bottom of the sidebar now has the green dot and says "Planning a ticket". This is so on every page and in the phone menu. It works in the running Kobble, with the real Claude in the demo project.

Before: Signals says "Doodle is planning a wish", the sidebar says "All resting".

![Before: Doodle plans, the sidebar says all resting](issue-1452-before.png)

After, on Signals (green dot, "1 at work", and the dot beside Planning):

![After, on Signals](issue-1452-signals.png)

On Home, in the team panel, and in the menu on a phone:

![After, on Home](issue-1452-home.png)
![The team panel says Planning a ticket under Doodle](issue-1452-team.png)
![After, in the menu on a phone](issue-1452-phone.png)

## Tried

- [x] While Doodle plans, the sidebar shows it at work on every page

  Seen on Signals and Home: "Doodle: Planning a ticket", "1 at work", and the same on the face beside Planning. Still right after reloading the page.

- [x] The team panel and the phone menu show it too

- [x] Doodle rests again when planning ends or somebody presses Stop, without reloading

- [x] While Sieve sorts and Doodle plans, both are lit and the line says "2 at work"

- [x] Planning a ticket while also working on an exploration

  The face says "Planning a ticket", Doodle counts once, and the team panel lists both: "Thinking: The basket is empty when people come back to pay · Planning a ticket". With the exploration alone the face says "Exploring an idea".

- [x] The words exist in English, Italian and German

  From the test and the three language files; I looked at the running page in English only.

## Noticed beside this card

While Signals said "Sieve is sorting", the sidebar often said "All resting". That was card #1502, whose fix has since reached main and is now in this branch too. After bringing main in I ran the near checks, but didn't try the running page again.

## What I did in the demo project

I added three short wishes on Signals, had Sieve sort and Doodle plan them (one stopped with Stop), and sent Doodle one message in exploration X-1. The builder stayed off.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
