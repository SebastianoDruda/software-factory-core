# Choice

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [UI docs](../index.md)

**Type:** Reference · Answers: how does a person pick one of several?

**Use it for:** One of a few options, or an answer to a question.

## Examples

```tsx example: A name, and one line where the name is not enough
<div
  className="grid w-full max-w-[270px] gap-2.5"
  role="radiogroup"
  aria-label="Where it runs"
>
  <ChoiceCard
    chosen={true}
    icon={<Laptop />}
    title="This computer"
    text="Suggested"
    onChoose={() => undefined}
  />
  <ChoiceCard
    chosen={false}
    icon={<Globe />}
    title="A server"
    text="Runs day and night"
    onChoose={() => undefined}
  />
</div>
```

## Good and not

```tsx good: Suggested, beside the one the AI proposes
<div className="grid w-full max-w-[270px] gap-2.5">
  <ChoiceCard
    chosen={false}
    icon={<Laptop />}
    title="This computer"
    text="Recommended"
    onChoose={() => undefined}
  />
  <ChoiceCard
    chosen={false}
    icon={<Globe />}
    title="A server"
    text="Runs day and night"
    onChoose={() => undefined}
  />
</div>
```

```tsx not: All alike, though the AI picked one
<div className="grid w-full max-w-[270px] gap-2.5">
  <ChoiceCard
    chosen={false}
    icon={<Laptop />}
    title="This computer"
    text="On this machine"
    onChoose={() => undefined}
  />
  <ChoiceCard
    chosen={false}
    icon={<Globe />}
    title="A server"
    text="Runs day and night"
    onChoose={() => undefined}
  />
</div>
```

```tsx good: The picked answer spins, the others dim
<Button variant="ring" busy>This computer</Button>
<Button variant="ring" disabled>A server</Button>
```

```tsx not: The answer lands in the reply box and waits for Send
<Input defaultValue="This computer" aria-label="Reply" className="max-w-[180px]" />
<Button><Send />Send</Button>
```

## Rules

- A name, and one line where the name alone doesn't say it.
- A picked answer is sent at once.
- Mark the recommended one, and anything the AI suggested, with a badge
  ("Recommended", in words, never a sparkle or a gradient alone).
- A kobold's question in a chat: each answer is a button of its own, its
  number always showing, and own words are set apart. Answered, the question
  stays readable with only the pick, green with a tick and **Change**.
- What waits for an answer on a board has a blue ring and says
  **Waiting for you**, then **Answered**.
- An answer that is tried out first (a slider, an order) has one line saying
  what will be sent next to **Send**, from the start; then **✓ Sent**, and
  **Send again** once changed.
- Many options: a combobox (`packages/dashboard/src/components/ui/combobox.tsx`).

**See:** `packages/dashboard/src/components/choice-card.tsx`; in a chat
`packages/dashboard/src/extensions/explorations/ask-widget.tsx`; tried out
first `packages/dashboard/src/extensions/explorations/board/sketch-send.tsx`
