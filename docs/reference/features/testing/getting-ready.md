# Getting ready

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Features](../index.md)

**Type:** Reference · Answers: how does a team know, before the first test, that Mimic can use the apps?

## What it does

A new project's Testing page (no persona, no test, never tried) says what a
test gives, with **Start**; **Plan a run right away** passes it. Nothing is
opened, started or asked of the AI before a press.

**Start**, and later **Check again**, has Mimic try whether it can get in:
each app is started as a test starts it, opened, and signed in to with the
product's made-up sign-in (`standIns.signIn`). One box says how it went:

- per app: signed in, opens without signing in, no made-up user to sign in
  as, does not open, or (without the AI) started and waiting. **Add one** or
  **Let Bolt fix it** makes a card in To do, one for each app.
- the people: while there is no persona, one suggestion for each kind of
  user the products name (`users`), leaving out other programs; nobody is
  added before the press.
- the phone simulator, when the project has a phone app: the Needs setup
  entry, with **Set it up** and **Not on this computer**.

While a card is being built it waits, and says so. When all is there, one
line is left, with **Check again**. A project with a persona or a test that
was never tried has only that offer. A test that finds it cannot open the app
or sign in brings the box back. Testing never requires any of this: **Plan a
run** works throughout. A test signs in with the same made-up sign-in.

## Rules that must hold

- Only a press starts it: not opening the page, a timer or a merge.
- An app counts as usable only when Mimic got in.
- Only the made-up copy, never the live app.

## Where it lives

| Part      | Where                                                                                    |
| --------- | ---------------------------------------------------------------------------------------- |
| The try   | `packages/server/src/extensions/testing/access.ts`                                       |
| The guide | `packages/skills/skills/persona-test/getting-in.md`                                      |
| The box   | `packages/dashboard/src/extensions/testing/access-box.tsx`                               |
| The file  | `factory/kobble/testing-access.json`: the last try, this computer's own, kept out of git |
