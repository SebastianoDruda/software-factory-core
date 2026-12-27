// A frame keeps its keys to itself: Escape pressed in a drawing is pressed
// again on the frame, so what is open around it (a card made bigger) closes.

export function pressEscape(frame: Element | null): void {
  frame?.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
  );
}
