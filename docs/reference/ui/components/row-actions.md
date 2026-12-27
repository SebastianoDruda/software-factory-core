# Row actions

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [UI docs](../index.md)

**Type:** Reference · Answers: what can a person do on a row without opening it?

**Use it for:** Actions that repeat on every row or card of a list.

## Examples

```tsx example: The first action grey, the others outlined, a round X
<PillButton tone="grey" onClick={() => undefined}><ArrowRight className="size-3.5" />Send</PillButton>
<PillButton tone="outline" onClick={() => undefined}><FlaskConical className="size-3.5" />Explore</PillButton>
<Button variant="ghost" size="icon-sm" aria-label="Dismiss"><X /></Button>
```

## Good and not

```tsx good: A white Update on each row, one Update all 3 above
<div className="grid gap-2">
  <Button>
    <Download />
    Update all 3
  </Button>
  <Button variant="ring">
    <Download />
    Update
  </Button>
  <Button variant="ring">
    <Download />
    Update
  </Button>
</div>
```

```tsx not: A dark Update on every row
<div className="grid gap-2">
  <Button>
    <Download />
    Update
  </Button>
  <Button>
    <Download />
    Update
  </Button>
  <Button>
    <Download />
    Update
  </Button>
</div>
```

```tsx good: Send all 3, once, at the top
<PillButton tone="grey" onClick={() => undefined}>
  <ArrowRight className="size-3.5" />
  Send all 3
</PillButton>
```

```tsx not: Send all in every group
<div className="grid gap-2">
  <PillButton tone="grey" onClick={() => undefined}>
    <ArrowRight className="size-3.5" />
    Send all
  </PillButton>
  <PillButton tone="grey" onClick={() => undefined}>
    <ArrowRight className="size-3.5" />
    Send all
  </PillButton>
</div>
```

## Rules

- Light: the first action a small grey pill, the others outlined, a round X to throw away. Also when only one row has one.
- Always visible, never only on hover. On a phone they shrink to their icons.
- On a ticket in Signals: a slim grey button without a frame, a kobold's face
  and one word, right beside the X.
- An action for all items is offered once for the whole page, and says how many.

**See:** `packages/dashboard/src/extensions/signals/ready-row.tsx`, `packages/dashboard/src/extensions/signals/sieve-bits.tsx`
