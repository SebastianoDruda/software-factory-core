# Home is an overview of widgets

Home now shows **what needs you**, your **open explorations**, the **factory's last 7 days** and the **last signals**. The team arranges the widgets, makes each half or full width, and adds more. It does what the card asks, as far as it could be seen. The one thing to compare yourself is the four numbers against GitHub.

![Home now](issue-1179-start-wide-en.png)

Tried on the made-up example company, with a made-up board and made-up AI.

## Fixed while trying it

- The four numbers stayed as dashes on the first visit after Kobble started.
- Stuck cards showed a long reason that cut off how long they had waited. They now say a few words, as your plan has it: "Your decision, 2 h ago".
- When the explorations couldn't be read, Home said "No open exploration". It now says it couldn't read them, and so does Last signals.
- A refused **Finish** cut its reason off.
- On a phone, "Today" under the chart and some German rows were cut off.

## For you to know

- **The four numbers were never read from a real GitHub project.** This copy had no key for the trial project.
- **The `status` and `reviews` blocks go at once**, without being announced one release before.
- **Look** lists every card in Review that isn't being merged, also those the board doesn't mark "Needs you".
- **The loop** is no longer on Home from the start. It can be added.
- **Finish** may stop because Doodle has something to say. The exploration then opens, and a second press sends.
- **Versions** is left out where no releases are made.
- To try things with your real settings, the team could add an example settings file for the server and the page.

## Checked

- [x] Needs you: Switch on, Decide, Look, Finish and Add do what they say
  - A double click sent the switch, the answer and Finish only once. Add opens the key's field; no key was saved.

  ![A question answered from Home](issue-1179-decide.png)
- [x] An unfinished hand-off is finished from Home, on the same card, and leaves Home
- [ ] The Sort row
  Nothing in the example waited to be sorted.
- [x] An exploration with a question shows once, and one alone takes the whole widget

  ![One exploration alone](issue-1179-one-alone.png)
- [x] A tile shows its picture, or a calm empty place

  The picture here is a stand-in put into the example.

  ![A tile with a picture](issue-1179-tile-picture.png)
- [x] A handed-off exploration leaves Home
- [ ] The four numbers match a hand count on GitHub for the same seven days
  Compare them once this runs on your project.
- [x] An old `factory/home.json` reads and keeps its order
- [x] A removed extension's widget leaves and comes back in its place (its test)
- [x] Drag, move by keyboard, half and full, take off, add and reset, kept after a reload

  ![Arranging](issue-1179-arranging-wide-en.png)

  ![Add a widget](issue-1179-add-wide-en.png)
- [x] All eight new widgets

  ![Every widget](issue-1179-widgets-wide-en.png)
- [x] Explorations that can't be read are said so

  ![Could not be read](issue-1179-unread.png)
- [ ] An empty new factory, and GitHub out of reach
  Neither was set up here.
- [ ] Home opens as fast as before
  Measured while it was built: 0.37 s before, 0.43 s after, within the spread. Not measured again; this computer was very busy.
- [x] English, German and Italian, wide and on a phone, with nothing scrolling sideways

  ![Every widget on a phone, German](issue-1179-widgets-phone-de.png)

  ![Arranging on a phone, German](issue-1179-arranging-phone-de.png)

  ![Add a widget on a phone, Italian](issue-1179-add-phone-it.png)

## What was changed in the example

One card was answered, one exploration was handed off, and Bolt was switched on for a while and is off again.

<!-- software-factory:try-it %7B%22open%22%3A%22%2F%22%2C%22setUp%22%3A%22%22%7D -->
