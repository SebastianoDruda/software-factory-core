# Home is an overview of widgets

Home now shows **what needs you**, the **open explorations**, the **factory's last 7 days** and the **last signals**. The team arranges the widgets, makes each half or full width, and picks more from **Add a widget**. An unfinished hand-off is one row with **Finish**.

![Home before](issue-1179-before.png)
![Home now](issue-1179-start-wide-en.png)

Tried on the made-up example company, with a made-up board and made-up AI.

## For you to know

- **The four numbers were never read from a real GitHub project.** The key for the trial project was not in this copy, so what GitHub is asked is only tested against a stand-in. Please compare them with a hand count once this runs on your project.
- **The `status` and `reviews` blocks go at once**, without being announced one release before. Cards to review are now rows of Needs you.
- **The loop is no longer on Home from the start.** It can be added.
- **Finish can take a few minutes.** Doodle's Expert reads first. If there is something to say, the exploration opens and the next press sends.
- **Versions is left out** where no releases are made, such as a board kept only on this computer.
- To try things with your real settings, the team could add an example settings file for the server and the page.

## Checked

- [x] Needs you: Switch on and answering a question from Home work, and the row goes
  - [x] Finish started the hand-off check and opened the exploration; I did not press the second send
- [x] An exploration with a question shows once: as a tile, or as a row when its tile is not shown
- [x] A handed-off exploration leaves Home
- [ ] The four numbers match a hand count on GitHub for the same seven days
- [x] An old `factory/home.json` reads and keeps its order
- [x] A removed extension's widget leaves and returns in its place (test)
- [x] Drag, half or full, take off, add and reset stay after a reload; moving up by keyboard works
- [x] Home opens about as fast as before
  - Median 0.37 s before (7 loads), 0.43 s after (15 loads), on the example board. Both had single loads of about 1 s, so the difference is within the spread.
- [x] English, Italian and German, wide and on a phone: nothing scrolls sideways
- [x] All tests (none failing), the other checks and the built page

## Pictures

Arranging, and the Add window:
![Arranging](issue-1179-arranging-wide-en.png)
![Add a widget](issue-1179-add-wide-en.png)

Every widget:
![All widgets](issue-1179-widgets-wide-en.png)

On a phone, in German and Italian:
![Every widget, phone, German](issue-1179-widgets-phone-de.png)
![Arranging, phone, German](issue-1179-arranging-phone-de.png)
![Add a widget, phone, Italian](issue-1179-add-phone-it.png)

A question answered from Home:
![Answering from Home](issue-1179-decide.png)

The other sizes and languages are beside these, as `issue-1179-*.png`.
