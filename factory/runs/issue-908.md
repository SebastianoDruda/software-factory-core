# A card only Kobble can fix no longer enters the build line

Before a card goes to **To do** (from an exploration, `card agree`, or Signals), Kobble now asks whose problem it is. One that only Kobble can fix waits in Backlog, stuck, as **Kobble's to fix**, and is reported to Kobble while sending is switched on. Nothing for a company to do.

I tried it in the demo project with the real AI. Reports went to the demo's made-up board.

![The held card, reported](issue-908-reported.png)

- [x] A Kobble problem sent from an exploration never reaches To do

  Pressed **Send it to be built** twice on an idea about the factory's permission rules. One card (#928), held. Doodle had already said by itself that only Kobble can fix it.

  ![The exploration after sending](issue-908-exploration.png)

- [x] The same from Signals (through Sprocket) and from `card agree`

  ![Sprocket's answer](issue-908-signals.png)

- [x] With sending on, it is reported in general words and the card links the post

  Two reports arrived, from `card agree` and Signals. Neither named anything of the shop's.

- [x] With sending off, nothing claims it was reported

  The card shows the words to send instead. Here in German; Italian on a narrow phone screen read well too.

  ![German](issue-908-german.png)

- [x] A project problem still goes to To do

  A shop bug sent from Signals (double press: one card), and a `card agree` about the project's own slow hook that talks about "the factory's builder".

- [x] A person can overrule it or drop it

  **Let it try again**, pressed twice, moved the card to To do with one "Build it anyway". **Close card → Not needed** closed it.

- [~] The team is told about every Kobble problem that comes in through Signals

  Not when Sieve sorts it first. Sieve puts it away under "Passed on and finished", saying it should go to Kobble's makers, but reports nothing. It never reaches To do, so nothing is built in vain. This was outside the plan; filed as #1333.

- [ ] A check that fails, Kobble's own repository, and a split hand-off

  Not tried in the running page. The first two are covered by tests with a pretend check and board.

**Different from the plan**

- A held card has its own kind, **Kobble's to fix**, instead of "Could not finish".
- **Ask Sprocket** in the Stuck popup now closes the popup, for every stuck card (not pressed by me).

**Worth knowing**

- The judgement is an AI's, so far tried only on made-up cards. A wrong hold costs one tap.
- Sending a ticket takes a few seconds longer.
- Sending is off for a team that never chose, although decision 0092 says on. It was like that before this card; filed as #1335.
- Sprocket's hand-off of a Backlog issue makes a second card (found while building, #1325).

To try the code with your own settings, the team could add an example settings file (`.env.example`) to the two products.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Ffactory%22%2C%22setUp%22%3A%22%22%7D -->
