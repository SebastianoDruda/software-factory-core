# On a Mac, a script can no longer pass for your browser by taking its name

**What is different:** on a Mac, Kobble now asks which file is really running (`lsof`), not what the program was started as (`ps`). If the Mac gives no answer, the browser is let in by hand, as before. Linux and Windows behave as before.

**Not tried on a Mac: there is none here.** So the fault was never seen happening, and the fix is not proven where it matters.

- [x] On Linux, a detached script started under Chrome's name is refused
    Tried with the real lookup from this copy. Linux already read the real file.
- [!] Looking for the fault in the running product
    It could not show it: this copy's Kobble is a trial one that lets every page press, and it runs on Linux.
- [x] A new test starts a program under Chrome's name and checks that the real file is found
    Passes on Linux. It also runs on a Mac, where the old code should fail it. Together with the other browser-lookup and letting-in tests: 27 of 27 pass, as do lint, format and types.
- [ ] On a Mac, the script is refused
    Quickest check there: `npm run test:file -- packages/server/test/own-browser.test.ts`
- [ ] On a Mac, Safari and one other browser (with what pages keep cleared) can press at once, without **Connect**
- [ ] On a Mac, the program itself is the first file `lsof` names, also for Safari, Firefox and a web view inside another app
    This is how `lsof` should work, not something seen. If it is wrong, the browser is asked to connect by hand. Nobody gets in who should not by that mistake alone.

**Unsure**

- A program built on purpose to load a browser's file ahead of its own could perhaps still fool this, at least on older Intel Macs. A plain script cannot.
- Chrome on a Mac keeps a second copy of its main program elsewhere. Its connections should come from a helper that has no such copy, but this needs the Mac check above.

**Different from the plan:** the new test runs on Linux too, not only on a Mac. `lsof` is also asked in UTF-8, so a home folder with letters such as ü is read correctly. `codesign` was not needed as far as can be told without a Mac.

Nothing to do for teams.
