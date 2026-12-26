# Empty

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [UI docs](../index.md)

**Type:** Reference · Answers: what shows when there is nothing yet?

**Use it for:** A page or list has nothing in it.

## Examples

```tsx example: What will be here and how to get it
<div className="grid w-full max-w-[280px] gap-2.5 text-center text-[13px]">
  <p className="font-medium">Nobody else is here yet</p>
  <div className="flex gap-2">
    <Input aria-label="Email" placeholder="name@company.com" />
    <Button>
      <Mail />
      Send invite
    </Button>
  </div>
</div>
```

## Good and not

```tsx good: All quiet: one line, no button
<p className="text-[13px] text-muted-foreground">All quiet</p>
```

```tsx not: No data, with a button nobody needs
<div className="grid justify-items-center gap-2 text-[13px]">
  No data
  <Button variant="ring">Refresh</Button>
</div>
```

## Rules

- Say what will be here and how to get it, with one button that goes there, or the field itself.
- Empty because all is done is good news: one line, no button.
- A calm picture may help, such as the faces. Nothing childish.
- Failed to load is not empty: show the problem, keep what was there.

**See:** `packages/dashboard/src/extensions/signals/before-launch.tsx`
