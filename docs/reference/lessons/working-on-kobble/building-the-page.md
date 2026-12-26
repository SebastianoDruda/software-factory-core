# Lessons from building Kobble's page

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Lessons](../index.md)

**Type:** Reference · Answers: which traps have we hit while building Kobble's page (`packages/dashboard`), and what do we keep doing because of them?

- **A new library fails a test until its package is named.**
  `packages/kits/test/libraries.test.ts` reads the Library column of a
  blueprint's libraries table: a row that names only the library's words
  (**Sonner**, shadcn's toast) left `sonner` without a row. Keep: the cell
  has the exact package name, in backticks
  ([run](../../../../runs/issue-547-quiet-hand-off.md)).
- **What a button does that ends its screen is told by a toast.** A hand-off
  closes the window or page it was pressed on, so a line on that screen
  would go with it. Keep: the toast (Sonner, `components/ui/sonner.tsx`) is
  mounted once in `packages/dashboard/src/app/app.tsx`, inside the router so
  a link in a toast works, and one toast id per thing told (the card's
  number) lets two sources, the button's answer and a status seen changing,
  tell it without showing it twice
  ([quiet hand-off](../../features/planning/quiet-hand-off.md)).
- **An address parameter can already mean something on a sibling address.**
  `/factory` and `/factory/flow` are the same page, and `?card=` already opens
  the flow dialog. Keep: look for the parameter's name before adding it; the
  Build page's card link is `?open=`.
- **A state that follows the address is set while rendering, not in an
  effect.** The lint rule `react-hooks/set-state-in-effect` refuses
  `setOpen` in an effect, and a page function over 12 branches fails the
  complexity rule. Keep: compare the address's value with the last one seen
  and set the state in the render, in a hook of its own
  (`packages/dashboard/src/extensions/factory/linked-card.ts`).
- **A type check that hangs may be the machine, not the code.** With other
  copies busy (load average above 20) `tsc` ran past 8 minutes twice, then
  finished in 12 seconds alone. Run it by itself again before suspecting a
  loop.
- **Padding on an inline `<span>` in a table head pads only its first line.**
  An option's line in a choice's trade-off table ran against the column's
  divider from its second line on, while the same words in a grid looked
  right. Keep: a piece of text that wraps and carries padding is a block
  (`block px-2`), as `Difference` in
  `packages/dashboard/src/extensions/explorations/board/choice-node.tsx` is
  ([run](../../../../factory/runs/issue-566-choice-option-line.md)).
- **The React lint rules shape a hook.** `react-hooks/purity` refuses
  `Date.now()` in a render and `react-hooks/set-state-in-effect` refuses a
  state set in an effect. Keep: let go of a hold by comparing in the render
  (`if (held === actual) setHeld(null)`) and by a timer's callback, and test
  the rule as a plain function.
- **A page piece of 80 lines or 12 branches fails lint, and a type imported
  back from its parent makes a cycle.** The card panel had to be split into
  head, tabs and bodies, and the shared `Known` type moved to the child
  (`panel-tabs.tsx`). Keep: split by what changes together at the start, and
  run `npm run check:borders:dashboard` with lint.
- **`prettier --write` on a whole package changes files the card never
  touched.** Run it on the folders the card changes.
- **`Date.now()` in a component fails the lint (`react-hooks/purity`).** Give
  the function a default argument (`now = Date.now()`) and pass `undefined`
  ([run](../../../../factory/runs/issue-638-building-card-shows-its-step.md)).
- **The lint limits shape the first design.** At most 5 parameters, 12
  branches in a constructor and 60 lines in a function: a fourth option on
  `plugInto` became one object, `Talk.finish` a field instead of a
  constructor option, and a long list of buttons was split in two. Plan the
  shape for them instead of finding out at the commit.
- **The page's tests have no DOM, and only `.ts` modules with `.ts` imports
  load.** A `memo` cannot be rendered twice in a test. Keep: put the logic
  in a `.ts` module and test the identity `memo` relies on; leave "does not
  draw again" to the browser check.

More, each on a page of its own: [the page's data](page-data.md),
[looking at the page](looking-at-the-page.md) and
[a page at its limit](size-limits-docs.md).
