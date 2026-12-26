# Feature check of card #996

<!-- prettier-ignore-start -->

## #996 Phone apps are tried on a simulator, by the factory and by you

The checking agent gets a "phone" tool that opens a phone app on a simulator: it taps, types, swipes and takes pictures for the card's page. Try it has **Open on the simulator**. **Needs setup** warns, with the steps, while a project has a phone app and no simulator works. Without a simulator the card is tried in the browser and its page says why. One simulator runs at a time, a person first.

**Fixed in the first check:**
- Named phone pictures were never saved in a real run, so none could reach a card's page. The phone's control only writes under the folder it starts in; it now starts in the card's run folder.
- The Factory page's own first start of a phone now waits for enough free memory.
- "Expo Go is not on the phone" is no longer repeated in English underneath.
- The feature doc said Build gets the phone tool too; only the checking step does.

**This second look:** the only changes since are the latest main, merged without conflicts, and a change to the test ports. The type check and the five phone test files pass. On the merged code, the Factory page's warning, the card's "browser only" line and its popup show as before. The other verdicts stand from the first check.

**Checked** in the first round in the running page and on a real Android emulator. The full Expo Go path used a throwaway copy of the virtual phone, so yours was not changed.

**What was made and removed:** a phone app added to the demo project for the check, removed afterwards.

**Noticed:**
- A computer whose simulator works shows the warning for the minute its first start takes.
- Expo Go's round "Tools" button lies over the app in phone pictures.
- The demo products of two card copies ask for the same addresses (3000 and 5173), so System shows "Problem" in one of them.
- `packages/dashboard/.env` and `packages/server/.env` have no example file a copy could use.

## Proof

Not proven: promises 8, 10, 17, 18, 19.

1. A missing or broken simulator shows in Needs setup for a phone app, also when no card is being built, with what is wrong.
   - **Did:** On the merged code, added the phone app starter to the demo project and opened the Factory page, with no card building.
   - **Saw:** The page started the emulator itself, then showed Needs setup: "Phone simulator. Expo Go is not on the phone."
     ![](issue-996-check2-warning.png)
   - **Verdict:** Proven
2. The popup says what it is for, its size and licence, the steps, Check again and Not on this computer; Kobble installs nothing by itself.
   - **Did:** Pressed Set it up on the real failed state and on a missing-parts state; opened it again on the merged code.
   - **Mocked:** The missing-parts state (no SDK, no virtual phone, no virtualisation, no Xcode) was answered in the browser; this computer has those parts.
   - **Saw:** Purpose, about 15 GB, Android SDK Licence Agreement, Expo Go 220 MB MIT, the numbered steps, Check again, Not on this computer, and "Kobble installs nothing by itself."
     ![](issue-996-check2-popup.png)
     ![](issue-996-check-de-popup.png)
   - **Verdict:** Proven
3. The warning goes by itself once the simulator really starts.
   - **Did:** First check: started a phone with Expo Go through the card's own check, writing where the running server reads, then reloaded the Factory page. The merge did not touch this.
   - **Mocked:** The virtual phone was a copy of yours with Expo Go put on it, started by a script with the card's code, not by pressing Check again.
   - **Saw:** Before: Needs setup held Phone simulator. After the real start: no Needs setup box.
     ![](issue-996-check-warning.png)
     ![](issue-996-check-warning-gone.png)
   - **Verdict:** Proven
4. Not on this computer puts the warning away.
   - **Did:** First check: pressed it in the popup and reloaded the page.
   - **Saw:** The Phone simulator box was gone after the reload.
     ![](issue-996-check-dismissed.png)
   - **Verdict:** Proven
5. No warning for a project without a phone app, and no iPhone simulator is asked for on a PC.
   - **Did:** First check: opened the Factory page without a phone app; read the popup on this Linux computer with the real answers.
   - **Saw:** No Phone simulator box without a phone app. With one, the popup had only an Android section.
     ![](issue-996-check-no-phone-app.png)
     ![](issue-996-check-popup.png)
   - **Verdict:** Proven
6. An agent with the phone tool opens the app, taps, types, swipes and finds what only a phone shows.
   - **Did:** First check: ran claude with only the card's phone tool on a real emulator, on the try-out app with three planted faults, which it was not told about. One run.
   - **Mocked:** The tool was started by a script, not by a factory step; the virtual phone was a copy with Expo Go.
   - **Saw:** In 84 s it reported: "Swiping up doesn't move the list", "It's a crimson, pinkish red" and the keyboard "covers 'Save note' completely". It saved a note by typing and tapping.
   - **Verdict:** Proven
7. The agent's pictures are saved from the phone in the card's run folder.
   - **Did:** First check: asked for named pictures; after the fix, called screenshot with a name through the real tool on the real emulator.
   - **Saw:** Before the fix the save was refused: the folder was "not in the list of allowed directories". After it: "Saved: .../factory/runs/issue-996-phone-start.png", showing the app on the phone.
     ![](issue-996-phone-start.png)
   - **Verdict:** Proven
8. A phone app's card goes from To do to Review with phone pictures on its page.
   - **Verdict:** Not proven: The running factory can only use this computer's virtual phone, which has no Expo Go, and I did not change it.
   - **Look at:** Phone pictures on a finished phone card
   - **Try it:** Put Expo Go on your virtual phone with the steps in Needs setup, then move a small layout card of a phone app to To do.
   - **Should see:** The card reaches Review with pictures taken from the phone on its page.
9. In Try it, Open on the simulator stands beside the other ways in, says what it is doing, and says what went wrong.
   - **Did:** First check: opened Try it on card #900 with the phone app and pressed Open on the simulator. The merge did not touch Try it.
   - **Saw:** "Starting the phone and the app. This takes a minute or two.", then "Expo Go is not on the phone." The browser buttons stayed.
     ![](issue-996-check-try-it.png)
     ![](issue-996-check-try-it-starting.png)
     ![](issue-996-check-try-it-result.png)
   - **Verdict:** Proven
10. Open on the simulator starts the card's version in a phone on your screen.
     ![](issue-996-check-try-it-phone.png)
   - **Verdict:** Not proven: The same code opened the Try it copy on a phone without a window (same screen as the browser), but no visible window was seen.
   - **Look at:** The phone window Try it opens
   - **Try it:** On a computer with Expo Go on its virtual phone, press Try it on a phone card, then Open on the simulator.
   - **Should see:** A phone appears on your screen showing the card's version, and Try it says the app is open.
11. When nothing is set up, Open on the simulator opens the setup popup.
   - **Did:** First check: pressed the button in Try it with no simulator ready.
   - **Mocked:** The answer saying no simulator is ready was changed in the browser.
   - **Saw:** The Phone simulator popup opened with its steps.
     ![](issue-996-check-try-it-popup.png)
   - **Verdict:** Proven
12. A card tried without a simulator says so, with why and a link to the steps.
   - **Did:** Opened demo card #900 on the merged code and pressed How to set it up; the other two reasons were seen in the first check.
   - **Mocked:** Demo card data; the memory and own-build reasons were swapped in the browser.
   - **Saw:** "Tried in the browser only, the simulator isn't set up." with How to set it up, which opened the popup; also the not-enough-memory and needs-its-own-build lines.
     ![](issue-996-check2-card.png)
     ![](issue-996-check-card-own-build.png)
   - **Verdict:** Proven
13. Phone pictures on a card's page keep a phone's proportions.
   - **Did:** First check: showed a real phone screenshot on card #900, then enlarged it.
   - **Mocked:** The picture was added to the card's text and served in the browser.
   - **Saw:** A 1080x2424 picture drawn at 186x418, and tall and unstretched when enlarged.
     ![](issue-996-check-card-picture.png)
   - **Verdict:** Proven
14. The new words are in English, German and Italian and fit the screen.
   - **Did:** First check: read the warning, popup and card line in German and Italian, and the Italian popup at 375 px.
   - **Saw:** All translated, with no sideways overflow. No before pictures exist, as these are all new parts.
     ![](issue-996-check-de-popup.png)
     ![](issue-996-check-it-card.png)
     ![](issue-996-check-it-popup-narrow.png)
   - **Verdict:** Proven
15. The app on the simulator reaches only its trial copy (Android).
   - **Did:** First check: read the phone's screen for the try-out app, which fetches an outside address and the copy.
   - **Saw:** "NO https://example.com" and "OK 200 http://localhost:8791/status".
     ![](issue-996-phone-start.png)
   - **Verdict:** Proven
16. One simulator at a time, a person goes first, and it closes afterwards, also after a failure and when Kobble stops.
   - **Did:** Ran the phone-simulator, try-it-simulator and phone-android tests again on the merged code.
   - **Saw:** All pass: the second waits, a person takes it, a failed start frees the turn and shuts the phone, and stopping closes it. No emulator was left running.
   - **Verdict:** Proven
17. A card waiting for the simulator says so.
   - **Verdict:** Not proven: It needs two phone cards building at once in the running factory.
   - **Look at:** The line of a card that waits for the phone
   - **Try it:** With the simulator set up, press Open on the simulator while a phone card is being checked, or let two be checked at once.
   - **Should see:** The waiting card says it is waiting for the phone simulator.
18. The iPhone simulator works on a Mac, Try it asks iPhone or Android, and iPhone-only lines stay open on other computers until tried there.
   - **Verdict:** Not proven: There is no Mac here; the iPhone path has never run. It also has no network block like Android's, only the copy's settings.
   - **Look at:** Try it on a Mac
   - **Try it:** On a Mac with Xcode and Expo Go on its simulator, press Try it on a phone card, then Open on the simulator.
   - **Should see:** It asks iPhone or Android, and the iPhone opens showing the card's version.
19. The simulator fits in memory beside a card being built.
   - **Verdict:** Not proven: I did not measure it with a card building; the iPhone figure and the popup's sizes are estimates.
   - **Look at:** Free memory while a phone card is checked and another builds
   - **Try it:** With two cards at once, watch the computer's memory while the phone is open.
   - **Should see:** Both carry on without the computer slowing to a crawl.
20. The Board gallery's cards are not changed by this.
   - **Did:** First check: opened the Board gallery in the copy and read the diff.
   - **Saw:** Its cards drew as usual; no component of the gallery's cards is in this card's change. Main was not opened side by side.
     ![](issue-996-check-gallery.png)
   - **Verdict:** Proven

## Feature check limited

No Mac here, and the virtual phone on this computer has no Expo Go (I did not change it). So not tried: the iPhone, a phone card taken from To do to Review by a running factory, Open on the simulator with its window visible, and the memory used while a card builds.

## Not checked

- The try-out was repeated once, not five times; the five-run figures are the builder's.
- The full check suite, which the factory runs.

## Next step

Android works in my runs, after a fix so phone pictures are saved. Put Expo Go on your virtual phone and try one phone card before merging; the iPhone needs a Mac.

<!-- software-factory:check {"promises":[{"promise":"A missing or broken simulator shows in Needs setup for a phone app, also when no card is being built, with what is wrong.","verdict":"proven","did":"On the merged code, added the phone app starter to the demo project and opened the Factory page, with no card building.","saw":"The page started the emulator itself, then showed Needs setup: \"Phone simulator. Expo Go is not on the phone.\"","screenshots":["factory/runs/issue-996-check2-warning.png"]},{"promise":"The popup says what it is for, its size and licence, the steps, Check again and Not on this computer; Kobble installs nothing by itself.","verdict":"proven","did":"Pressed Set it up on the real failed state and on a missing-parts state; opened it again on the merged code.","saw":"Purpose, about 15 GB, Android SDK Licence Agreement, Expo Go 220 MB MIT, the numbered steps, Check again, Not on this computer, and \"Kobble installs nothing by itself.\"","mocked":"The missing-parts state (no SDK, no virtual phone, no virtualisation, no Xcode) was answered in the browser; this computer has those parts.","screenshots":["factory/runs/issue-996-check2-popup.png","factory/runs/issue-996-check-de-popup.png"]},{"promise":"The warning goes by itself once the simulator really starts.","verdict":"proven","did":"First check: started a phone with Expo Go through the card's own check, writing where the running server reads, then reloaded the Factory page. The merge did not touch this.","saw":"Before: Needs setup held Phone simulator. After the real start: no Needs setup box.","mocked":"The virtual phone was a copy of yours with Expo Go put on it, started by a script with the card's code, not by pressing Check again.","doubts":[4],"screenshots":["factory/runs/issue-996-check-warning.png","factory/runs/issue-996-check-warning-gone.png"]},{"promise":"Not on this computer puts the warning away.","verdict":"proven","did":"First check: pressed it in the popup and reloaded the page.","saw":"The Phone simulator box was gone after the reload.","screenshots":["factory/runs/issue-996-check-dismissed.png"]},{"promise":"No warning for a project without a phone app, and no iPhone simulator is asked for on a PC.","verdict":"proven","did":"First check: opened the Factory page without a phone app; read the popup on this Linux computer with the real answers.","saw":"No Phone simulator box without a phone app. With one, the popup had only an Android section.","screenshots":["factory/runs/issue-996-check-no-phone-app.png","factory/runs/issue-996-check-popup.png"]},{"promise":"An agent with the phone tool opens the app, taps, types, swipes and finds what only a phone shows.","verdict":"proven","did":"First check: ran claude with only the card's phone tool on a real emulator, on the try-out app with three planted faults, which it was not told about. One run.","saw":"In 84 s it reported: \"Swiping up doesn't move the list\", \"It's a crimson, pinkish red\" and the keyboard \"covers 'Save note' completely\". It saved a note by typing and tapping.","mocked":"The tool was started by a script, not by a factory step; the virtual phone was a copy with Expo Go."},{"promise":"The agent's pictures are saved from the phone in the card's run folder.","verdict":"proven","did":"First check: asked for named pictures; after the fix, called screenshot with a name through the real tool on the real emulator.","saw":"Before the fix the save was refused: the folder was \"not in the list of allowed directories\". After it: \"Saved: .../factory/runs/issue-996-phone-start.png\", showing the app on the phone.","screenshots":["factory/runs/issue-996-phone-start.png"]},{"promise":"A phone app's card goes from To do to Review with phone pictures on its page.","verdict":"not-proven","why":"The running factory can only use this computer's virtual phone, which has no Expo Go, and I did not change it.","doubts":[2],"look_at":"Phone pictures on a finished phone card","try_it":"Put Expo Go on your virtual phone with the steps in Needs setup, then move a small layout card of a phone app to To do.","should_see":"The card reaches Review with pictures taken from the phone on its page."},{"promise":"In Try it, Open on the simulator stands beside the other ways in, says what it is doing, and says what went wrong.","verdict":"proven","did":"First check: opened Try it on card #900 with the phone app and pressed Open on the simulator. The merge did not touch Try it.","saw":"\"Starting the phone and the app. This takes a minute or two.\", then \"Expo Go is not on the phone.\" The browser buttons stayed.","screenshots":["factory/runs/issue-996-check-try-it.png","factory/runs/issue-996-check-try-it-starting.png","factory/runs/issue-996-check-try-it-result.png"]},{"promise":"Open on the simulator starts the card's version in a phone on your screen.","verdict":"not-proven","why":"The same code opened the Try it copy on a phone without a window (same screen as the browser), but no visible window was seen.","doubts":[3],"screenshots":["factory/runs/issue-996-check-try-it-phone.png"],"look_at":"The phone window Try it opens","try_it":"On a computer with Expo Go on its virtual phone, press Try it on a phone card, then Open on the simulator.","should_see":"A phone appears on your screen showing the card's version, and Try it says the app is open."},{"promise":"When nothing is set up, Open on the simulator opens the setup popup.","verdict":"proven","did":"First check: pressed the button in Try it with no simulator ready.","saw":"The Phone simulator popup opened with its steps.","mocked":"The answer saying no simulator is ready was changed in the browser.","screenshots":["factory/runs/issue-996-check-try-it-popup.png"]},{"promise":"A card tried without a simulator says so, with why and a link to the steps.","verdict":"proven","did":"Opened demo card #900 on the merged code and pressed How to set it up; the other two reasons were seen in the first check.","saw":"\"Tried in the browser only, the simulator isn't set up.\" with How to set it up, which opened the popup; also the not-enough-memory and needs-its-own-build lines.","mocked":"Demo card data; the memory and own-build reasons were swapped in the browser.","screenshots":["factory/runs/issue-996-check2-card.png","factory/runs/issue-996-check-card-own-build.png"]},{"promise":"Phone pictures on a card's page keep a phone's proportions.","verdict":"proven","did":"First check: showed a real phone screenshot on card #900, then enlarged it.","saw":"A 1080x2424 picture drawn at 186x418, and tall and unstretched when enlarged.","mocked":"The picture was added to the card's text and served in the browser.","screenshots":["factory/runs/issue-996-check-card-picture.png"]},{"promise":"The new words are in English, German and Italian and fit the screen.","verdict":"proven","did":"First check: read the warning, popup and card line in German and Italian, and the Italian popup at 375 px.","saw":"All translated, with no sideways overflow. No before pictures exist, as these are all new parts.","doubts":[6],"screenshots":["factory/runs/issue-996-check-de-popup.png","factory/runs/issue-996-check-it-card.png","factory/runs/issue-996-check-it-popup-narrow.png"]},{"promise":"The app on the simulator reaches only its trial copy (Android).","verdict":"proven","did":"First check: read the phone's screen for the try-out app, which fetches an outside address and the copy.","saw":"\"NO https://example.com\" and \"OK 200 http://localhost:8791/status\".","screenshots":["factory/runs/issue-996-phone-start.png"]},{"promise":"One simulator at a time, a person goes first, and it closes afterwards, also after a failure and when Kobble stops.","verdict":"proven","did":"Ran the phone-simulator, try-it-simulator and phone-android tests again on the merged code.","saw":"All pass: the second waits, a person takes it, a failed start frees the turn and shuts the phone, and stopping closes it. No emulator was left running."},{"promise":"A card waiting for the simulator says so.","verdict":"not-proven","why":"It needs two phone cards building at once in the running factory.","look_at":"The line of a card that waits for the phone","try_it":"With the simulator set up, press Open on the simulator while a phone card is being checked, or let two be checked at once.","should_see":"The waiting card says it is waiting for the phone simulator."},{"promise":"The iPhone simulator works on a Mac, Try it asks iPhone or Android, and iPhone-only lines stay open on other computers until tried there.","verdict":"not-proven","why":"There is no Mac here; the iPhone path has never run. It also has no network block like Android's, only the copy's settings.","doubts":[1],"look_at":"Try it on a Mac","try_it":"On a Mac with Xcode and Expo Go on its simulator, press Try it on a phone card, then Open on the simulator.","should_see":"It asks iPhone or Android, and the iPhone opens showing the card's version."},{"promise":"The simulator fits in memory beside a card being built.","verdict":"not-proven","why":"I did not measure it with a card building; the iPhone figure and the popup's sizes are estimates.","doubts":[5],"look_at":"Free memory while a phone card is checked and another builds","try_it":"With two cards at once, watch the computer's memory while the phone is open.","should_see":"Both carry on without the computer slowing to a crawl."},{"promise":"The Board gallery's cards are not changed by this.","verdict":"proven","did":"First check: opened the Board gallery in the copy and read the diff.","saw":"Its cards drew as usual; no component of the gallery's cards is in this card's change. Main was not opened side by side.","doubts":[7],"screenshots":["factory/runs/issue-996-check-gallery.png"]}],"limited":"No Mac here, and the virtual phone on this computer has no Expo Go (I did not change it). So not tried: the iPhone, a phone card taken from To do to Review by a running factory, Open on the simulator with its window visible, and the memory used while a card builds.","not_checked":["The try-out was repeated once, not five times; the five-run figures are the builder's.","The full check suite, which the factory runs."],"next_step":{"answer":"try-first","say":"Android works in my runs, after a fix so phone pictures are saved. Put Expo Go on your virtual phone and try one phone card before merging; the iPhone needs a Mac."},"try_it":{"open":"/factory"}} -->

<!-- prettier-ignore-end -->
