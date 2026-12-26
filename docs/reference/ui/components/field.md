# Field

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [UI docs](../index.md)

**Type:** Reference · Answers: how does a person type something in?

**Use it for:** Text, a number, an address.

## Examples

```tsx example: A label above, the value suggested
<div className="w-full max-w-[240px] text-left">
  <Field label="Version" id="version">
    <Input id="version" defaultValue="1.4.3" />
  </Field>
</div>
```

## Good and not

```tsx good: A value suggested, with its reason
<div className="grid w-full max-w-[260px] justify-items-start gap-2 text-left text-[13px]">
  <p>
    <b>1.4.3</b>, because only fixes were merged.
  </p>
  <Button variant="ring">
    <Pencil />
    Change
  </Button>
</div>
```

```tsx not: An empty field: Version number
<Input
  aria-label="Version number"
  placeholder="Version number"
  className="max-w-[240px]"
/>
```

```tsx good: A mistake said under its field, in words that help
<div className="w-full max-w-[240px] text-left">
  <Field
    label="Version"
    id="mistake"
    problem="Use three numbers with dots, like 1.4.3."
  >
    <Input id="mistake" defaultValue="1.4" aria-invalid />
  </Field>
</div>
```

```tsx not: Invalid input
<div className="w-full max-w-[240px] text-left">
  <Field label="Version" id="invalid" problem="Invalid input">
    <Input id="invalid" defaultValue="1.4" aria-invalid />
  </Field>
</div>
```

## Rules

- Leave out what Kobble can find itself, or suggest a value with its reason.
- A label above it, and a help line under it only when needed.
- A mistake is said under its field, in words that help to fix it. What was typed stays.

**See:** `packages/dashboard/src/components/field.tsx`
