// What a signal's buttons do: Hand off / Explore / Dismiss, and answering
// one of Sieve's proposals with Yes or No.
// Explore opens the exploration right away in Sprocket's window, as a chat:
// the window starts it, so Doodle begins from the signals; the signal slides
// away at the click, and comes back when it did not go. Hand off and Dismiss
// take a while (a card is made, issues are closed): the signal stays, working,
// until the server says it is done.

import { useState } from "react";

import { messageOf, post } from "@/api/client";
import { joinExploration } from "@/lib/join-exploration";
import type { SortDone, SortGroup, SortingView } from "@/api/schemas/signals";

export type Doing = SortingView["working"][number]["did"];

export type ThingActing = ReturnType<typeof useThingAct>;

const doingOf = (route: string): Doing | null =>
  route === "handoff" || route === "dismiss" ? route : null;

export function useThingAct(
  group: SortGroup,
  // What the server says it is doing with it now, if anything.
  working: Doing | null,
  onSaid: (said: string) => void,
  // Bolt has it: the row stays, so its press is over once it is taken back.
  given = false,
) {
  const [pressed, setPressed] = useState<Doing | null>(null);
  const [busy, setBusy] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [wasGiven, setWasGiven] = useState(given);
  if (given !== wasGiven) {
    setWasGiven(given);
    setPressed(null);
    setBusy(false);
  }
  const doing = working ?? pressed;
  const send = (route: string, body: Record<string, unknown>) => {
    setBusy(true);
    setPressed(doingOf(route));
    setLeaving(route === "explore");
    return post<{ done?: SortDone }>(`/api/kobble/signals/group/${route}`, {
      group: group.id,
      ...body,
    }).then(
      (said) => {
        // Handed off or dismissed, it stays so until the list is read again.
        if (!doingOf(route)) setBusy(false);
        const to = said.done?.did === "exploration" ? said.done.id : null;
        if (to) joinExploration(to);
        return true;
      },
      (error: unknown) => {
        setBusy(false);
        setPressed(null);
        setLeaving(false);
        onSaid(messageOf(error));
        return false;
      },
    );
  };
  const act = (route: string, body: Record<string, unknown> = {}) => {
    void send(route, body);
  };
  // Says whether it was accepted, so the reason asked for is not lost.
  const dismiss = (why: string) => send("dismiss", { why });
  const answer = (proposal: string, yes: boolean) => {
    act("proposal", { proposal, yes });
  };
  return { busy: busy || doing !== null, doing, leaving, act, answer, dismiss };
}
