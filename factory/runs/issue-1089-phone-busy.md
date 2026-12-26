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
6. Real emulator check (scripts in `factory/scratch/`), docs.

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
- The AVD here has no Expo Go; the scripts install it into the read-only instance.
