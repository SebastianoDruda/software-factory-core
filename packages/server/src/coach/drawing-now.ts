// The card Doodle draws while it still writes it: its title, read from what
// is written of the tool call so far, or the card it changes. So the board
// shows it from its first second, not once it is finished.

import type { ToolWritten } from "@software-factory/core";

// `card`: the id of the card it changes; none for a new one. `title`: none
// until it is written.
export type Drawing = { card: string | null; title: string | null };

const CARD = /__card$/;

// A whole text argument in JSON that has not ended.
function argument(input: string, name: string): string | null {
  const found = new RegExp(
    String.raw`"${name}"\s*:\s*("(?:[^"\\]|\\.)*")`,
  ).exec(input);
  return found?.[1] ? (JSON.parse(found[1]) as string) : null;
}

// The drawing after more of a tool call was written; the same object while
// nothing about it changed.
function drawingAfter(
  tool: ToolWritten | null,
  now: Drawing | null,
): Drawing | null {
  if (!tool) return null;
  if (!CARD.test(tool.name)) return now;
  const drawing = tool.input ? now : null;
  const card = drawing?.card ?? argument(tool.input, "id");
  const title = drawing?.title ?? argument(tool.input, "title");
  if (drawing?.card === card && drawing.title === title) return drawing;
  return { card, title };
}

export class DrawingNow {
  now: Drawing | null = null;
  private readonly changed: () => void;

  constructor(changed: () => void) {
    this.changed = changed;
  }

  // More of a tool call was written, or its next message began.
  readonly heard = (tool: ToolWritten | null): void => {
    this.become(drawingAfter(tool, this.now));
  };

  // It is on the board.
  done(): void {
    this.become(null);
  }

  private become(drawing: Drawing | null): void {
    if (drawing === this.now) return;
    this.now = drawing;
    this.changed();
  }
}
