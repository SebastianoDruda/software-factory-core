// The exploration's page inside the planning window (planning-popup.tsx): what
// is different there. None: it is on its own page.

import { createContext, useContext } from "react";

export type InPopup = Readonly<{
  // It fills the whole screen for now.
  whole: boolean;
  onWhole: () => void;
  onHide: () => void;
  // It was dropped, so it leaves the window.
  onGone: () => void;
  // Another one there that asks the team something, to answer meanwhile.
  next: { title: string; go: () => void } | null;
}>;

export const PopupContext = createContext<InPopup | null>(null);

export const useInPopup = () => useContext(PopupContext);
