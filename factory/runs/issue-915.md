# A card tried in its copy now reaches the copy's other products

**What is different**
- Where a copy's settings file holds the usual local address of one of your products, the copy writes its own address there. This works both ways: a screen's address for its server, and the server's list of allowed screens. Nothing has to be declared.
- A product's test settings (`checkEnv`) can name another product: `{port:<id>}`, `{address:<id>}`, `{port:<id>:<SETTING>}`.
- There is nothing new on screen, and companies have nothing to change.

**What I tried:** a made-up project with a web app and a server, through the same code the builder and **Try it** use to make their copies. I didn't press a button in Kobble's page.

- [x] A building copy's settings files name the copy's own products, in both directions

  `VITE_API_URL=http://localhost:3000/api` became `http://localhost:20099/api`, and the server's list of allowed screens got the screen's new port. An outside address, another local port (9999), a database address, `PORT=3000` and a comment line stayed.
- [x] The copy made for **Try it** does the same, and the owner's checkout stays unchanged
- [x] A program that reads its settings file gets an answer from the copy's product

  Covered by a test with a real git copy and a small real server.
- [x] Test settings get another product's port and address in the copy

  A product name that doesn't exist gives an empty value, as it already does in `copyEnv`.
- [x] A settings file your project commits is left alone

  **This failed at first, and I fixed it.** If a committed settings file matched its example, the copy rewrote it, and the card's commit then **deleted it** from the repository. Committed files are now skipped. A new test covers it.
- [~] **Try it** on a phone gets an address the phone can reach

  Tested in code with a made-up network address. No real phone or Expo app was used.
- [x] The copy **Run the checks** tries a card in does the same

  This copy came in with the latest main. A new test covers it.
- [x] After bringing main in: lint, format, types and the nearest tests

  Two files clashed. Main's new second run of a failed built-version check, and its run without the card's change, are kept, and both now use the copy's addresses.

**What turned out differently from the plan**
- The plan guessed that Expo putting its file above the given settings made the first attempt fail. That was not confirmed. The fix covers any setting that sits only in a settings file.
- The same also happens for the copy Sieve tries a bug in.

**Worth knowing**
- Any `localhost` address with a product's usual port is taken to mean that product, even if something else of yours listens on that port.
- Prototype copies are not changed, because they run against a pretend backend.
- Kobble's page and server have no example settings file, so their copies get none. The team could add a `.env.example` to each.
