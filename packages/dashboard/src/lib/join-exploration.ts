// Opens an exploration in the planning window from anywhere on a page (Explore
// on a signal, a card's question), over the page the team is on. The extension
// that draws the window listens, so pages never reach into it.

const JOIN = "kobble:join-exploration";

export function joinExploration(id: string): void {
  window.dispatchEvent(new CustomEvent(JOIN, { detail: id }));
}

// The planning window listens: it takes the exploration in.
export function onJoinExploration(listener: (id: string) => void): () => void {
  const heard = (event: Event) => {
    if (event instanceof CustomEvent && typeof event.detail === "string")
      listener(event.detail);
  };
  window.addEventListener(JOIN, heard);
  return () => {
    window.removeEventListener(JOIN, heard);
  };
}
