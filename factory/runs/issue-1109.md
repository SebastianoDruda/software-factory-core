## A project that already deploys can connect that to Ship with one answer

**What is different**

- Before the first version, Shipping is an empty page with **Start**, and **Go to the first version** under it.
- After a press, Parcel reads the project for a way to deploy and asks **Yes** or **No**. It only reads.
- **Yes** makes a card in To do that connects the script to Ship. **No** leaves everything as it is.
- A project that already runs something on a release is never asked.
- No company has to do anything.

Before:

![Shipping before this change](issue-1109-before.png)

Now, before the first version:

![The empty page with Start](issue-1109-empty.png)

**Fixed while trying it:** after **Yes**, the new card did not show in To do for up to 5 minutes. It now shows at once. Its title also showed stray backticks.

**Tried** in the demo project with the real AI

- [x] With nothing to deploy, one line says so, with a text to copy
  Pressed Start twice in a hurry. The copied text arrived in the clipboard.

  ![Nothing found](issue-1109-nothing.png)
- [x] With a deploy script that also runs after every merge, Parcel asks, and says what would change

  ![The question](issue-1109-question.png)
- [x] Yes makes one card, which shows in To do at once
  A double click also made only one card.

  ![The line that names the card](issue-1109-yes.png)
  ![The card in To do](issue-1109-board.png)
- [x] In German on a phone: the tab closed while Parcel looked, then No
  The question was waiting when I came back. After No it was not asked again.

  ![The question in German](issue-1109-question-de-phone.png)
- [x] A project that already runs a command after a release sees no question
- [ ] **Connect a script**, under **What happens when you ship**
  It only shows when something is ready to ship, and I could not get the demo there. Automatic tests cover when it is offered. To see it: merge something in a project that said No, then open that section.
- [ ] Pressing **Ship** on real GitHub with the connected script
  I released nothing. While building, the script step was run on a made-up server: it said it failed with the server off, and Run again worked.

**Worth knowing**

- If you say **Yes** and then delete the card, Shipping keeps saying that card connects it, and offers no way to look again. To undo it, delete `factory/memory/taste/ship-and-deploy.md`. This could be its own card.
- After **No**, you can only ask Parcel again while something is ready to ship.
- The answer is shared with your team's other computers.
- The server's blueprint had no **What must always work** list. Five journeys were drafted for it; please check them.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fshipping%22%2C%22setUp%22%3A%22%22%7D -->
