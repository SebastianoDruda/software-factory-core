# Feature check of card #1089

<!-- prettier-ignore-start -->

## The phone simulator works on a busy computer

- **Agents no longer time out.** A call to the phone answers within about 30 seconds. While the phone starts or another card has it, it says so and the agent calls again.
- **No phone is left on.** Ending a step, a person asking for the phone, or a phone nobody uses closes it, also while it is still starting.
- **"Open" means the app is there.** Kobble looks at what the phone shows, tries once more, and then says what it sees.
- **A card says why it was not tried on a phone,** including "the screen could not be read" and "ready only after the trying had ended".
- **The screen can be read again.** Each step now has its own screen-reading server, stopped with the step.

**How to try it:** in Try it on a phone app's card, press **Open on the simulator**.

**Checked on an Android emulator with Expo Go 58.0.7:** ten of ten openings showed the app, four of them on a heavily loaded computer. Two phone steps at once both got the phone, one after the other, and none was left on. The 51 phone tests pass.

**Not seen:** the button itself with a phone window, the iPhone simulator, and the earlier startup crash, which did not come back and whose cause is still unknown.

## Proof

Not proven: promises 11, 12, 13.

1. An agent that tries a phone app gets the phone and sees the app, also on a busy computer, with no call timing out.
   - **Did:** Ran the builder step's phone tool (turnPhone) with the real screen reader and a real emulator under 16 busy loops, one scripted agent and one real claude.
   - **Mocked:** The two steps' phone tools were driven directly, not by two cards going through the builder; Expo Go was installed at each start; a small copy of the starter app.
   - **Saw:** Both read the screen and took a screenshot of the app. The longest call took 30.0 s. The real claude answered: The app's screen says: "Check 1089: the app is here".
   - **Verdict:** Proven
2. When another has the phone, the agent is told at once, goes on and comes back.
   - **Did:** Let the real claude ask for the phone while the first step held it.
   - **Saw:** After 2 s it got "The phone is in use on this computer. Your turn is kept: go on with other checks, and call `screen` again before you finish." It said "The phone is busy but my turn is kept, so I'll call `screen` again." and got the phone once the first step ended.
   - **Verdict:** Proven
3. Two phone cards at once are both tried on the phone, one after the other, and no phone is on afterwards.
   - **Did:** Same run; the computer was made to look out of memory while the first step held the phone, then both steps were ended.
   - **Mocked:** Steps started from a script, not by the builder; free memory made up.
   - **Saw:** The second step still got a phone tool, both saw the app in turn, neither card page got a browser-only line, and afterwards no emulator and no screen-reader folder was left.
   - **Verdict:** Proven: Seen with the two steps' own phone tools; two real cards were not run through the builder.
4. Ending a step also ends a start that is still under way and gives the turn back.
   - **Did:** Called open, ended the step 6 s later, then looked for an emulator.
   - **Saw:** Closed in 0.6 s; no emulator running.
   - **Verdict:** Proven
5. A phone nobody uses is closed, and started again when asked for.
   - **Did:** With the idle time set to 20 s, saw the app, waited, looked for an emulator, then asked again.
   - **Mocked:** Idle time shortened from 10 minutes to 20 seconds.
   - **Saw:** No emulator after the wait; the new phone started and its screen was read again.
   - **Verdict:** Proven
6. A person goes first, also while an agent's phone is starting.
   - **Did:** Started an agent's phone and, 6 s later, the code behind Open on the simulator.
   - **Saw:** The person's phone showed the app after 36 s; the agent was told the phone is in use and its turn is kept.
   - **Verdict:** Proven
7. The same app opened ten times for a person is there ten times, also with a busy computer.
   - **Did:** Ran Try it's own simulator code ten times, six quiet and four with 20 busy loops, and took the phone's picture each time it said open.
   - **Mocked:** Called from a script without a window, not by pressing the button; Expo Go installed at each start.
   - **Saw:** Ten pictures with the app's words; one app start each; about 35 s quiet and 105 s busy.
     ![](issue-1089-check2-ten-opens.png)
   - **Verdict:** Proven
8. When the app is not there, Kobble tries once more by itself and then says what the phone shows.
   - **Did:** Pressed Home on the phone right after the app was started, once, then at both tries; also pointed the app at an address nothing answers on.
   - **Saw:** Once: the app opened at the second try. Twice: "The phone shows its home screen." Dead address: "The app did not open on the phone, also at the second try: Something went wrong."
   - **Verdict:** Proven
9. Try it says in plain words why the app did not open, in English, Italian and German.
   - **Did:** Opened the Try it page of card 900 with each failure, in each language.
   - **Mocked:** The server's answer about the simulator was made up.
   - **Saw:** For example "Die App ging nicht auf: Sie ist abgestürzt, und das Telefon zeigte die Fehlerseite von Expo Go." and "L'app non si è aperta: il telefono mostrava la schermata Home."
     ![](issue-1089-check2-try-en.png)
     ![](issue-1089-check2-try-it.png)
     ![](issue-1089-check2-try-de.png)
   - **Verdict:** Proven
10. A card says why it was not tried on a phone, truthfully, in all three languages.
   - **Did:** On a real phone ended steps in different states and read the reason; opened card 900 with the reasons in each language.
   - **Mocked:** The failing screen reader was made up; the card's reason was put into the server's answer (the crash, busy, start and app lines were shown in Italian and German in round 1).
   - **Saw:** busy while another had the phone, late when the app was ready after the last call, read with a failing screen reader, crashed for a dead address, no line when the app was seen. The card shows for example "Provata solo nel browser: non è stato possibile leggere lo schermo del telefono."
     ![](issue-1089-check2-card-read-it.png)
     ![](issue-1089-check2-card-late-de.png)
     ![](issue-1089-check2-card-read-en.png)
   - **Verdict:** Proven
11. Pressing Open on the simulator in Try it brings up a phone window with the app.
   - **Verdict:** Not proven: The button was not pressed with a real phone and window: the demo has no phone app card, and a window would have opened on your screen. Only the code behind it was run.
   - **Look at:** Open on the simulator on a phone app's card
   - **Try it:** On a phone app's card in Review press Try it, then Open on the simulator.
   - **Should see:** A phone window opens and shows your app.
12. The startup crash about EventEmitter no longer happens, and its cause is known.
   - **Verdict:** Not proven: It did not show in any of this round's starts, so neither its cause nor whether this change prevents it is known. A second try and the error-page check are the safety net.
   - **Look at:** Whether the app ever opens to Expo Go's error page
   - **Try it:** Open your phone app on the simulator a few times over the next days.
   - **Should see:** The app each time, never "Something went wrong".
13. On an iPhone simulator the phone works the same way.
   - **Verdict:** Not proven: There is no Mac here. Kobble also does not look at what an iPhone shows after opening.
   - **Look at:** An iPhone simulator on a Mac
   - **Try it:** On a Mac, press Open on the simulator for a phone app and pick the iPhone.
   - **Should see:** The simulator opens with your app.

## Feature check limited

No Mac for the iPhone simulator, no phone app card in the demo to press the button with, and the earlier startup crash did not come back.

## Next step

The Android phone worked every time it was tried here. The button itself with a phone window, the iPhone simulator and the earlier startup crash were not seen; if one fails, only trying on the phone is affected and the browser check still works.

<!-- software-factory:check {"promises":[{"promise":"An agent that tries a phone app gets the phone and sees the app, also on a busy computer, with no call timing out.","verdict":"proven","did":"Ran the builder step's phone tool (turnPhone) with the real screen reader and a real emulator under 16 busy loops, one scripted agent and one real claude.","saw":"Both read the screen and took a screenshot of the app. The longest call took 30.0 s. The real claude answered: The app's screen says: \"Check 1089: the app is here\".","mocked":"The two steps' phone tools were driven directly, not by two cards going through the builder; Expo Go was installed at each start; a small copy of the starter app."},{"promise":"When another has the phone, the agent is told at once, goes on and comes back.","verdict":"proven","did":"Let the real claude ask for the phone while the first step held it.","saw":"After 2 s it got \"The phone is in use on this computer. Your turn is kept: go on with other checks, and call `screen` again before you finish.\" It said \"The phone is busy but my turn is kept, so I'll call `screen` again.\" and got the phone once the first step ended."},{"promise":"Two phone cards at once are both tried on the phone, one after the other, and no phone is on afterwards.","verdict":"proven","why":"Seen with the two steps' own phone tools; two real cards were not run through the builder.","did":"Same run; the computer was made to look out of memory while the first step held the phone, then both steps were ended.","saw":"The second step still got a phone tool, both saw the app in turn, neither card page got a browser-only line, and afterwards no emulator and no screen-reader folder was left.","mocked":"Steps started from a script, not by the builder; free memory made up.","doubts":[5]},{"promise":"Ending a step also ends a start that is still under way and gives the turn back.","verdict":"proven","did":"Called open, ended the step 6 s later, then looked for an emulator.","saw":"Closed in 0.6 s; no emulator running."},{"promise":"A phone nobody uses is closed, and started again when asked for.","verdict":"proven","did":"With the idle time set to 20 s, saw the app, waited, looked for an emulator, then asked again.","saw":"No emulator after the wait; the new phone started and its screen was read again.","mocked":"Idle time shortened from 10 minutes to 20 seconds."},{"promise":"A person goes first, also while an agent's phone is starting.","verdict":"proven","did":"Started an agent's phone and, 6 s later, the code behind Open on the simulator.","saw":"The person's phone showed the app after 36 s; the agent was told the phone is in use and its turn is kept."},{"promise":"The same app opened ten times for a person is there ten times, also with a busy computer.","verdict":"proven","did":"Ran Try it's own simulator code ten times, six quiet and four with 20 busy loops, and took the phone's picture each time it said open.","saw":"Ten pictures with the app's words; one app start each; about 35 s quiet and 105 s busy.","mocked":"Called from a script without a window, not by pressing the button; Expo Go installed at each start.","screenshots":["factory/runs/issue-1089-check2-ten-opens.png"]},{"promise":"When the app is not there, Kobble tries once more by itself and then says what the phone shows.","verdict":"proven","did":"Pressed Home on the phone right after the app was started, once, then at both tries; also pointed the app at an address nothing answers on.","saw":"Once: the app opened at the second try. Twice: \"The phone shows its home screen.\" Dead address: \"The app did not open on the phone, also at the second try: Something went wrong.\""},{"promise":"Try it says in plain words why the app did not open, in English, Italian and German.","verdict":"proven","did":"Opened the Try it page of card 900 with each failure, in each language.","saw":"For example \"Die App ging nicht auf: Sie ist abgestürzt, und das Telefon zeigte die Fehlerseite von Expo Go.\" and \"L'app non si è aperta: il telefono mostrava la schermata Home.\"","mocked":"The server's answer about the simulator was made up.","doubts":[8],"screenshots":["factory/runs/issue-1089-check2-try-en.png","factory/runs/issue-1089-check2-try-it.png","factory/runs/issue-1089-check2-try-de.png"]},{"promise":"A card says why it was not tried on a phone, truthfully, in all three languages.","verdict":"proven","did":"On a real phone ended steps in different states and read the reason; opened card 900 with the reasons in each language.","saw":"busy while another had the phone, late when the app was ready after the last call, read with a failing screen reader, crashed for a dead address, no line when the app was seen. The card shows for example \"Provata solo nel browser: non è stato possibile leggere lo schermo del telefono.\"","mocked":"The failing screen reader was made up; the card's reason was put into the server's answer (the crash, busy, start and app lines were shown in Italian and German in round 1).","doubts":[4,8],"screenshots":["factory/runs/issue-1089-check2-card-read-it.png","factory/runs/issue-1089-check2-card-late-de.png","factory/runs/issue-1089-check2-card-read-en.png"]},{"promise":"Pressing Open on the simulator in Try it brings up a phone window with the app.","verdict":"not-proven","why":"The button was not pressed with a real phone and window: the demo has no phone app card, and a window would have opened on your screen. Only the code behind it was run.","doubts":[2,6],"look_at":"Open on the simulator on a phone app's card","try_it":"On a phone app's card in Review press Try it, then Open on the simulator.","should_see":"A phone window opens and shows your app."},{"promise":"The startup crash about EventEmitter no longer happens, and its cause is known.","verdict":"not-proven","why":"It did not show in any of this round's starts, so neither its cause nor whether this change prevents it is known. A second try and the error-page check are the safety net.","doubts":[1],"look_at":"Whether the app ever opens to Expo Go's error page","try_it":"Open your phone app on the simulator a few times over the next days.","should_see":"The app each time, never \"Something went wrong\"."},{"promise":"On an iPhone simulator the phone works the same way.","verdict":"not-proven","why":"There is no Mac here. Kobble also does not look at what an iPhone shows after opening.","doubts":[3,7],"look_at":"An iPhone simulator on a Mac","try_it":"On a Mac, press Open on the simulator for a phone app and pick the iPhone.","should_see":"The simulator opens with your app."}],"limited":"No Mac for the iPhone simulator, no phone app card in the demo to press the button with, and the earlier startup crash did not come back.","next_step":{"answer":"safe","say":"The Android phone worked every time it was tried here. The button itself with a phone window, the iPhone simulator and the earlier startup crash were not seen; if one fails, only trying on the phone is affected and the browser check still works."}} -->

<!-- prettier-ignore-end -->
