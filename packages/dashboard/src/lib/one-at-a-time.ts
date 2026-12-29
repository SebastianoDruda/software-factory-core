// A send that ignores being pressed again (a double click, Enter twice)
// until the one before has arrived, or failed.

export function oneAtATime(): (send: () => Promise<unknown>) => void {
  let sending = false;
  return (send) => {
    if (sending) return;
    sending = true;
    const done = () => {
      sending = false;
    };
    void send().then(done, done);
  };
}

// A box empties only once what it sent was accepted. What is left in it
// then: words added after those stay; changed otherwise, all of it stays.
export const withoutSent = (now: string, sent: string): string =>
  now.startsWith(sent) ? now.slice(sent.length).trimStart() : now;
