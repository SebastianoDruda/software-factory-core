# The phone simulator on a busy computer (#1089)

Card: https://github.com/danielplan/software-factory-core/issues/1089
(the card holds the agreed plan: an agent gets the phone, "open" only when the
app is there, no phone left on, the card says why not on a phone).

## Plan and checks

1. `phone/android-app.ts`: open the app, wait until the old one is gone, look
   what is in front, try once more; "back" only while the menu shows.
2. `phone/phones.ts`, `android.ts`, `ios.ts`: a start can be stopped (step
   ended, a person came).
3. `phone/agent-phone.ts`: one start per step, calls answer in time, idle
   phone closed, why not tried.
4. Words for why (page, Try it) in en, it, de.
5. Tests: `phone-*.test.ts`, `try-it-simulator.test.ts`.
6. Real emulator check (throwaway scripts, not kept), docs.

## Done

All of the plan is built. On the real emulator with the shipped code: "Open on
the simulator" 10/10 (5 with 20 busy loops); two agents' phones at once both
served one after the other, no call over 30.0 s, nothing left on; a dead
address says `app-error`; a step closed during a start ends in 0.6 s with no
phone left. Repeated on the final code: seven opens and reopens, two cards,
dead address, nothing left on.

Decisions: a first "not ready" answer comes after 2 s, later calls wait 30 s
(so coming back is not spinning); a phone no call asked for in 10 minutes is
closed; an app that does not open closes the phone and `open` tries again.

## Reach

- `Why` (verdict.ts): Try it tab, Factory page warning (never kept for app problems).
- `BrowserOnly`: page-view.ts, page.ts, review-note.ts, dashboard schema and words.
- `Phones.check` opens a dummy app (no ports): must not wait for an app.

## Found (real emulator, Expo Go 58.0.7, port 5590, my own read-only instance)

- The home screen: `am force-stop` then `am start` at once races Android's
  teardown of the old task. Old way: every second open lost (7 of 7 after a
  running app). Waiting until the task is gone: 10 of 10, and 8 of 8 under load.
- The `EventEmitter` crash did not reproduce (about 25 opens, 4 fresh boots, load).
- The developer menu stays open after "Continue"; it needs one "back".
- The AVD here has no Expo Go; my scripts installed it into the read-only instance.

## Feature check, round 1 (26 December): back to Build

Real emulator (Pixel_10a, read-only, Expo Go 58.0.7, port 5592, own turn folder),
a copy of the starter app, scripts in `factory/scratch/` (git ignores them).

### Journeys

1. **Ten-times opening, Try it's `OnSimulator`** (window off, button not pressed).
   Nine opens, four with 20 busy loops: app in front each time, one start each.
   ![busy opens](issue-1089-check-busy-opens.png)
   The first five show the starter app's own "Loading…" (it has no backend).
   ![first five](issue-1089-check-five-opens.png)
2. **Two agents at once** (one scripted, one real `claude`), screen reader replaced
   by an adb stand-in: both saw the app, one after the other, no call over 30 s,
   claude called `screen` again by itself.
3. **Interruptions:** step ends during a start: closed in 0.5 s, no emulator.
   Person during an agent's start: open after 34 s, agent told "in use", why
   "busy". Dead address: "Something went wrong", also at the second try.
4. **Card lines in Italian and German** (state put into the server's answer): shown.
   ![de](issue-1089-check-card-crashed-de.png) ![it](issue-1089-check-card-start-it.png)

### Sent back

- With the product's real screen reader every `screen` fails (`mobilecli 1.0.29
  dump ui`: "device is offline"), on ports 5592 and 5580.
- The card then says "the phone did not start in time", though the app was open.

Still to check next round: Try it's failure lines in Italian and German.

## Fixes after round 1

- "device is offline": `mobilecli` (mobile-mcp's) keeps a per-computer server
  in `~/.mobilecli` that remembers a device as first seen. `control.ts` gives
  each control its own `MOBILECLI_HOME` and stops that server at close (waiting
  until it is gone: it recreates its folder as it ends). The control is made
  anew for a new phone.
- Why-lines: new `read` and `late`; a phone that had the app on never says
  `start`; `busy` follows what the agent was last told.
- Real emulator (port 5592) with the real control: elements and screenshot
  read, again after the idle close, no server or phone left.
- Still to check: Try it's failure lines in Italian and German.

## Feature check, round 2 (26 December): holds, two things not seen

Both changes asked for in round 1 are in. Real emulator (port 5592, own turn
folder), the product's own screen reader, a copy of the starter app.

### Journeys

1. **Two builder steps' phones at once** (`turnPhone`; one scripted, one real
   `claude`), 16 busy loops: both read the screen and took a picture, one after
   the other, no call over 30.1 s, no page got a browser-only line, no phone or
   screen-reader folder left.
2. **Ten openings through Try it's `OnSimulator`** (window off, called from a
   script), four with 20 busy loops: the app each time.
   ![ten opens](issue-1089-check2-ten-opens.png)
3. **Interruptions and faults:** step ends during a start (0.6 s, no phone);
   person during an agent's start (open after 36 s); idle close (set to 20 s)
   and a new start that reads again; Home pressed once while opening (opened at
   the second try), twice ("The phone shows its home screen"); app ready after
   the last call (`late`); made-up broken reader (`read`); dead address
   (`crashed`). No console problem looked into: the screens were fed by hand.
4. **Card and Try it lines** in en, it, de (server's answer made up): shown.
   ![try de](issue-1089-check2-try-de.png) ![read it](issue-1089-check2-card-read-it.png)

### Not seen

The **Open on the simulator** button pressed with a window; the iPhone
simulator (no Mac); the `EventEmitter` crash (did not show, cause unknown).
