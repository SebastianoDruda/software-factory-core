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
