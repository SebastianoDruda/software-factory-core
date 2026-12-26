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
