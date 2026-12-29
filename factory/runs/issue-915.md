# A card tried in its copy now reaches the copy's other products

**What is different**
- Where a copy's settings file holds the usual local address of one of your products, the copy writes its own address there. This works in both directions (a screen's server, the server's list of allowed screens). Nothing has to be declared.
- A product's test settings (`checkEnv`) can name another product: `{port:<id>}`, `{address:<id>}`, `{port:<id>:<SETTING>}`.
- Outside addresses, bare numbers, comment lines, your own settings files and your running app stay as they are.
- There is nothing new on screen, and companies have nothing to change.

- [x] The settings files of a building copy name the copy's own products, in both directions; a second run changes nothing
- [x] A program that reads its settings file gets an answer from the copy's product (two made-up products, real git copy, real server)
- [x] The copy made for **Try it** does the same, and the owner's `.env` stayed as it was
  Run once by hand on a made-up two-product project.
- [x] Test settings get another product's port and address in the copy
- [~] **Try it** on a phone gets an address the phone can reach
  Tested in code with a made-up network address. No real phone or Expo app was used.
- [x] Near checks: lint, types, docs and 237 tests

**What turned out differently from the plan**
- The guess about the first failed attempt (Expo putting its file above the settings it is given) was not needed and not confirmed. A setting that sits only in the settings file, with no `copyEnv`, kept the usual port whatever the program, and that is what is fixed.
- The same also happens for the copy Sieve tries a bug in.
- The core's `Workspace` got one small optional hook (`onSettings`), so the builder's copies can do this.
- One older lint complaint in `scripts/demo-case/make.ts`, a file I had to touch, is fixed too.

**Worth knowing**
- Any `localhost` address with a product's usual port is taken to mean that product, also if something else of yours listens on that port.
- A product set to never be started by the factory, but with a start command, also gets the copy's port in these files, as `copyEnv` already does. Nothing listens there unless you start it.
- Prototype copies are not changed: they run against a pretend backend.
