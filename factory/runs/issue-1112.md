## Signals with nothing yet now says what you get, with one button

A new project's Signals page shows one calm card: a picture, **Hear what people need**, one dark **Add**, and quietly under it **Send Mimic in** and **Connect the live app**. Before, it showed a connect line and a "No customers yet" card, or "All quiet" once connected. Testing and Shipping get theirs with their own cards, using the same shared part.

![The empty Signals page on a computer](issue-1112-signals-en-computer.png)
![The same page on a phone, in German](issue-1112-signals-de-phone.png)

I tried it on the demo project with its signals taken away. A made-up AI stood in.

- [x] Empty page on a computer (English, German) and a phone (German, Italian read, no sideways scrolling)
- [x] Opening it starts no AI and no app
  The only thing sent on opening was the language the page is shown in, as on every page.
- [x] **Add** with pasted text: the empty card goes away and Sieve starts reading
  A double press put it in once. Closing the box halfway kept what I had typed.
- [ ] Pasted text, a file or a recording, through to a signal
  The made-up AI never finished reading, so no signal came out. A recording also needs Whisper, which is not installed here (the builder saw that). Try it with the real AI.
- [x] **Connect the live app**, with **Back**
  A wrong address says so and keeps the form. The right one brought 8 first signals.

  ![First signals after connecting a made-up export](issue-1112-first-signals.png)
- [x] **Send Mimic in** opens Testing
- [ ] A Mimic run from there through to a signal
- [x] Once everything is handled, the empty page does not come back
  Connected, it says "All quiet" with **See handled signals**. Not connected, it says "All quiet" above the line about connecting.

  ![All handled, live app connected](issue-1112-all-sorted.png)
- [x] A page that could not load shows the problem, not the empty card (tests)
- [x] The UI docs have the rule, with a good and a not-good example, and name the three pages
  I read the text. I did not see the examples drawn.

## Choices of the builder you might change

- **All sorted, live app connected:** today's "All quiet" card with **See handled signals** stays, so it is more than one line.
- **All sorted, not connected:** it now says "All quiet" and keeps the line about connecting the app. Before, it wrongly said "No customers yet".
- **"Reading the project's records":** today's empty Signals has no such button. It was taken to mean that handled signals and the board's Backlog still come in by themselves. Say if you meant something else.
- A project that already has a Backlog on its board may see the empty page for a moment, then the Backlog arrives as signals.
- If a Mimic run ends with nothing found, the empty page comes back, because nothing ever arrived.
- **Send Mimic in** is hidden when Testing is not installed.
- The Italian and German words are new.

## Also in this change

- Two development-only tools for the page's first component tests: Testing Library and jsdom.
- The page's blueprint now has a draft **What must always work** list. Please check it. There are no browser tests for it yet, and not every line has its own test.
- The server's blueprint is too full for its list. The builder's draft, for whoever splits that page:
  - A card in To do is built, checked and handed over for review.
  - What a team wrote in its records is still readable after an update.
  - The page's buttons work only from that page.
  - `software-factory upgrade` brings a project to a newer core.
  - One project's factory never touches another's records.
- The team could add an example settings file for `packages/dashboard` and `packages/server`; this copy had none.
- Nothing for a company to do beyond restarting the factory after the update.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
