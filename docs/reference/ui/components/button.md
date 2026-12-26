# Button

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [UI docs](../index.md)

**Type:** Reference · Answers: which button do I take, and what is on it?

**Use it for:** Any press that does something.

## How it works

```tsx live:
<HowAPressWorks
  press="Hand off"
  marks={[
    "An icon|the same for the same action everywhere",
    "One to three words|that say what it does",
    "One dark one|per page, dialog or box",
  ]}
  steps={[
    "You press|Its words say what will happen.",
    "It works on it|It spins, and can't be pressed twice.",
    "You see it happened|On the page, or in a toast with a link.",
  ]}
  done="#12 is in To do"
  open="Open"
/>
```

A button has an icon, one to three words and, at most once per page, dialog or
box, a dark fill. A press answers at once: while it works it spins and takes no
second press, and then you see that it happened, on the page or in a toast with
a link.

## Examples

```tsx example: Dark, for the main action
<Button>
  <Package />
  Release 1.4.3
</Button>
```

```tsx example: White, for every other action
<Button variant="ring">
  <Pencil />
  Change
</Button>
```

```tsx example: Quiet, beside a stronger one
<Button variant="ghost">
  <X />
  Close
</Button>
```

```tsx example: Blue, only to add or start something on a page of lists
<Button variant="blue">
  <Plus />
  Add interviews or notes
</Button>
```

## States

```tsx example: While it runs
<Button variant="ring" busy>
  Handing off
</Button>
```

```tsx example: Can't be pressed
<Button variant="ring" disabled>
  <Send />
  Hand off
</Button>
```

```tsx example: Its icon alone, only when it is obvious
<Button variant="ring" size="icon-sm" aria-label="Hand off">
  <Send />
</Button>
```

## Good and not

```tsx good: One dark button in the box
<Button variant="ghost">Later</Button>
<Button><Package />Release 1.4.3</Button>
```

```tsx not: Three dark buttons side by side
<Button>Later</Button>
<Button>Notes</Button>
<Button>Release</Button>
```

```tsx good: Says what is added
<Button variant="blue">
  <Plus />
  Add interviews or notes
</Button>
```

```tsx not: Add what?
<Button variant="blue">+ Add</Button>
```

```tsx good: Short, with the number
<Button variant="ring">
  <Send />
  Hand off 2
</Button>
```

```tsx not: Says it twice
<Button variant="ring">
  <Send />
  Hand off all 2 ready
</Button>
```

```tsx good: Names what goes
<Button>
  <Trash2 />
  Delete #12
</Button>
```

```tsx not: Yes to what?
<Button>Yes</Button>
```

```tsx not: A red button
<Button variant="destructive">
  <Trash2 />
  Delete #12
</Button>
```

## Rules

- At most one filled button in a page, dialog or box. The others are white with
  a ring (`ring`), or quiet (`ghost`). `outline` looks the same as `ring`: take
  `ring`.
- Blue only for the one button that adds or starts something on a page of lists.
  Never green.
- No red button. A delete is the dark button with a bin, and its words name what
  goes. The `destructive` variant is not used.
- An icon before the words, the same for the same action everywhere: Play
  starts, Square stops, RotateCw restarts, Send hands off, Trash2 deletes, Plug
  connects, Download installs, Check saves.
- Only Cancel and the buttons of a simple yes or no dialog have none. A link
  button (`asChild`) puts its icon inside the link.
- An icon alone only when it is obvious. Otherwise add its words.
- One to three words that say what it does.
- On a row: [row actions](row-actions.md). While it runs:
  [waiting](../patterns/waiting.md).

**See:** `packages/dashboard/src/components/ui/button.tsx`
