# The phone simulator: phone apps tried on a phone

[Knowledge base](../../../../index.md) · [Reference](../../../index.md) · [Features](../../index.md) · [Try it](try-it.md)

**Type:** Reference · Answers: how does the factory open a phone app on a simulator, what does the owner press, what must be set up, and what happens without it?

A phone app that opens in Expo Go can be tried on a simulator of this computer:
by Mimic, and by you with **Open on the simulator**. Android works on any
computer that can run its emulator, iPhone on a Mac only. Without one, a card is
tried in the browser.

```mermaid
flowchart TD
  A[Mimic or you ask] --> B[Wait for the turn]
  B --> C[Phone starts, app opens]
  C -->|shows| D[Try it]
  C -->|twice not| E[Says what the phone shows]
```

## When Mimic tries a card

Mimic gets the phone when the copy runs a phone app and a simulator can be used.
It reads the screen, takes pictures, taps, types, swipes and presses back. The
simulator starts when Mimic first asks, and closes when the step ends.

Mimic decides whether the change can be seen there. What a simulator cannot show
(the camera, push messages, a real phone's sensors) stays open on the card's
page. A picture it keeps is shown there in a phone's proportions.

The app is opened in Expo Go from the card's own copy. On Android all the phone's
traffic goes through Kobble, which lets only the copy's own ports through. The
iPhone simulator shares the Mac's network, so there only the app's settings keep
it to the copy.

## When you press Open on the simulator

The button is in [Try it](try-it.md). The same version opens in a window on your
screen, and the tab says what it is doing. A Mac with both kinds asks "Which
phone?". With none set up, the button opens the setup steps. **Stop trying**
closes the simulator.

## One at a time

One simulator runs at a time on a computer.

- A card waits for its turn, and its line says so.
- You go first: when you ask, an agent's simulator is closed, or its start
  stopped, and the agent waits again.
- It is closed after a failed start, and when Kobble stops.

## When the app counts as open

On Android, Kobble looks at what the phone shows. The app is open when Expo Go is
in front and the app's code has started, or has shown no error for 45 seconds.

Expo Go's error page, the home screen or a load that does not end do not count.
Kobble then opens the app once more, and after that says what the phone shows.
The iPhone simulator is not looked at.

## Without one

A card is never stuck for a simulator. It is tried in the browser, and its page
says why:

- None is set up, or the app needs parts of its own.
- Too little free memory (about 5.5 GB for Android, 4 GB for an iPhone; not
  counted while another card holds the phone).
- The phone was busy or did not start in time, or was ready only after the trying
  had ended.
- The app crashed or did not open, or the screen could not be read.

## Setting it up

While a project has a phone app and no simulator works, **Needs setup** on the
Factory page holds "Phone simulator". Its popup shows what it is for, its size
and licence, the steps, and what is wrong with one that does not start.

- **Check again** starts it for real; the warning goes once it opens.
- **Not on this computer** hides the warning on this computer only.

Kobble installs nothing, and never warns about what the computer cannot have.
When everything is there but was never started, Kobble tries it once by itself.

On Android you need Android Studio, one virtual phone and Expo Go on it; on
Linux, also access to the computer's virtualisation. Kobble saves nothing to the
phone.

## For agents

| What                            | Where                                                                                     |
| ------------------------------- | ----------------------------------------------------------------------------------------- |
| The agent's tool                | `packages/server/src/extensions/factory/phone/agent-tool.ts`, `agent-phone.ts`, `step.ts` |
| Turns, starting, what is set up | `phone/phones.ts`, `phone/turn.ts`, `phone/computer.ts`                                   |
| Android, iPhone                 | `phone/android.ts`, `phone/android-app.ts`, `phone/ios.ts`                                |
| The way out, the app's settings | `phone/door.ts`, `phone/settings.ts`                                                      |
| The setup popup                 | `packages/dashboard/src/extensions/factory/phone-setup.tsx`                               |

- The tools are `open`, `screen`, `screenshot`, `tap`, `type`, `swipe` and
  `back`. Kept pictures are `issue-<card>-phone-<name>.png`.
- Every call answers within a minute, as the agent's side then gives up. While
  the phone starts or another has it, the first answer says so at once and later
  calls wait up to 30 seconds. One start is under way at a time.
- A phone no call asked for in 10 minutes is closed, and started again when asked
  for.
- The screen is read through mobile-mcp's `mobilecli`, with a server of its own
  for each step ([why](../../../lessons/factory/trying-a-card-for-real.md)).
- The app's `EXPO_PUBLIC_` settings point at the copy for the step, only where
  git ignores the copy's `.env.development.local`.
- On Android the developer menu is shut with "Continue" and "back", pressed only
  while it shows. Kobble waits until the closed app is gone before opening it
  again ([why](../../../lessons/factory/trying-a-card-for-real.md)).
- What a start said is kept in `phone/phone.json` in Kobble's home folder.
- Tested by the `phone-*` tests and `try-it-simulator.test.ts` in
  `packages/server/test/`. The iPhone path has not yet run on a Mac.

**Why:** [a simulator Kobble starts and closes itself](../../../../decisions/0996-a-simulator-kobble-starts-and-closes-itself.md)
