// What a coach has yet to hear, told with its next turn: words shown as said
// that no turn got to, the owner's changes to the map, and a Stop.

import { withNotes } from "./talk-parts.ts";

export class NextTurn {
  private unread: string[] = [];
  private ownerChanged = false;
  private stopped = false;
  // Whether the last prompt told of such a change.
  private toldChange = false;

  changedMap(): void {
    this.ownerChanged = true;
  }

  // The last answer ended, by a Stop or not.
  ended(stopped: boolean): void {
    this.stopped = stopped;
  }

  // Words a Stop kept from starting: read next turn.
  keep(words: string): void {
    this.unread.push(words);
  }

  // The coach never got the turn just stopped: its words, when shown as
  // said, and what it was to tell of are read with the next one.
  unbegun(words: string | null): void {
    if (words !== null) this.keep(words);
    this.ownerChanged ||= this.toldChange;
  }

  words(): string[] {
    return this.unread.splice(0);
  }

  prompt(text: string, spokenIn: string | undefined): string {
    const prompt = withNotes(text, {
      stopped: this.stopped,
      ownerChanged: this.ownerChanged,
      spokenIn,
    });
    this.toldChange = this.ownerChanged;
    this.ownerChanged = false;
    this.stopped = false;
    return prompt;
  }
}
