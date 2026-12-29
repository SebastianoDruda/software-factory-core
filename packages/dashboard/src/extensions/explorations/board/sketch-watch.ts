// Watches an interactive sketch's frame: it says it is alive twice a second.
// One silent for a few seconds (its script never ends) or saying its script
// failed is stopped, so the board stays usable. Starting gets longer: on a
// busy computer a good sketch can take a while to say its first word.

export const SILENT_MS = 5000;
// Until it has been heard once.
export const START_MS = 10_000;
const CHECK_MS = 1000;

// Whether the sketch has gone silent. `heard` is when it was last heard (0:
// never), `since` when the watching began. A page that was itself held up (a
// background tab, a busy computer) starts counting again.
export function silent(at: {
  now: number;
  checked: number;
  since: number;
  heard: number;
  hidden: boolean;
}): { gone: boolean; heard: number; since: number } {
  const { now, since, heard } = at;
  if (at.hidden || now - at.checked > CHECK_MS * 3)
    return { gone: false, heard: heard && now, since: now };
  const gone = heard ? now - heard > SILENT_MS : now - since > START_MS;
  return { gone, heard, since };
}

export function watchSketch(
  heard: { current: number },
  stop: () => void,
): () => void {
  let checked = Date.now();
  let since = checked;
  const timer = setInterval(() => {
    const now = Date.now();
    const next = silent({
      now,
      checked,
      since,
      heard: heard.current,
      hidden: document.hidden,
    });
    checked = now;
    since = next.since;
    heard.current = next.heard;
    if (next.gone) stop();
  }, CHECK_MS);
  return () => {
    clearInterval(timer);
  };
}
