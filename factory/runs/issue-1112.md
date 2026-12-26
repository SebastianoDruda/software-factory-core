## Signals with nothing yet now says what you get, with one button

A new project's Signals page shows one calm card: a picture, **Hear what people need**, one dark **Add**, and quietly under it **Send Mimic in** and **Connect the live app**. Before, it showed a connect line and a "No customers yet" card, or "All quiet" once connected. Testing and Shipping get theirs with their own cards, using the same shared part.

![The empty Signals page on a computer](issue-1112-signals-it-computer.png)
![The empty Signals page on a phone, in German](issue-1112-signals-de-phone.png)
![The live examples in the UI docs](issue-1112-ui-docs.png)

- [x] Empty page at computer and phone width, in English, Italian and German, with no sideways scrolling
- [x] Opening it starts no AI and no app
  The only thing sent on opening was the language the page is shown in, as on every page.
- [x] **Add** with pasted text or a file puts it on the page and the empty card goes away
  The made-up AI stood in and never finished reading, so no signal came out of these two here.
- [ ] **Add** with a recording, through to a signal
  The recording was taken in, then refused because Whisper is not installed on this computer.
- [x] **Connect the live app**, with **Back**: a made-up export brought 8 first signals
- [x] **Send Mimic in** opens Testing
- [ ] A Mimic run from there through to a signal
- [x] All sorted stays quiet, and a page that could not load shows the problem (tests)
- [x] The UI docs have the rule, with live examples
  The demo project cannot draw Kobble's own examples, so I drew them into the page by hand for the picture.
- [x] All checks pass (`verify:all`); two small doc edits came after it, and their format, docs and example checks passed

## Choices of mine you might change

- **All sorted, live app connected:** I kept today's "All quiet" card with **See handled signals**, so it is more than one line.
- **All sorted, not connected:** it now says just "All quiet" and keeps the sentence about connecting the app. Before, it wrongly said "No customers yet".
- **"Reading the project's records":** I found no such button on today's empty Signals. I took it to mean reading handled signals and the board's Backlog coming in by itself, and both are unchanged. Say if you meant something else.
- If a Mimic run ends with nothing found, the empty page comes back, because nothing ever arrived.
- If only the live app's sync failed, the problem shows above the empty card.
- **Send Mimic in** is hidden when Testing is not installed.
- The Italian and German words are mine.

## Also in this change

- Two development-only tools for the page's first component tests: Testing Library and jsdom.
- The page's blueprint now has a draft **What must always work** list. Please check it. There are no browser tests for it yet, and not every line has its own test.
- The server's blueprint is too full for its list (size limit). The draft, for whoever splits that page:
  - A card in To do is built, checked and handed over for review.
  - What a team wrote in its records is still readable after an update.
  - The page's buttons work only from that page.
  - `software-factory upgrade` brings a project to a newer core.
  - One project's factory never touches another's records.
- The team could add an example settings file for `packages/dashboard` and `packages/server`; this copy had none.
- Nothing for a company to do beyond restarting the factory after the update.
