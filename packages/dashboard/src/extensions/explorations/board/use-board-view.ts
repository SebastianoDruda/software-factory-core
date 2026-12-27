// Where the board looks: it opens fitted (a phone on the newest card) and
// moves to each new thing, large in the middle. It stays with it while things
// settle, and stays where a person moved it until the next new one. It moves to
// a thing the kobold points at while the page is open: what it pointed at
// before the page opened is old news, and the board opens fitted.

import { type OnMoveStart, useReactFlow } from "@xyflow/react";
import { useEffect, useRef } from "react";

import type { ThingNode } from "./nodes";
import { onPhone } from "./on-phone";

export function useBoardView(
  nodes: ThingNode[],
  arranged: number,
  pointed: { thing: string; times: number } | null,
): { moved: OnMoveStart; whole: () => void } {
  const { fitView } = useReactFlow<ThingNode>();
  // The things seen, the new one it looks at, and whether a person moved it.
  const view = useRef({
    seen: null as Set<string> | null,
    at: null as string | null,
    touched: false,
  });
  // The things' sizes: a card can change its size after it was laid out (a
  // prototype or a diagram settling to fit its card), and a fit made before
  // that opened the board far too small in its corner.
  const sizes = nodes
    .map((n) => `${String(n.measured?.width)}x${String(n.measured?.height)}`)
    .join("|");
  const ids = nodes.map((n) => n.id).join("|");
  useEffect(() => {
    if (arranged === 0) return;
    const now = view.current;
    const all = ids ? ids.split("|") : [];
    const newest = all.findLast((id) => now.seen && !now.seen.has(id));
    now.seen = new Set(all);
    if (newest) {
      now.at = newest;
      now.touched = false;
    }
    if (now.touched) return;
    // Never too small to read: a phone opens on the newest card.
    const on = now.at ?? (onPhone() ? all.at(-1) : undefined);
    // On the next frame, once the things moved to their places.
    const frame = requestAnimationFrame(() => {
      void fitView({
        duration: 400,
        ...(on && all.includes(on)
          ? {
              nodes: [{ id: on }],
              maxZoom: 1.25,
              padding: onPhone() ? 0.06 : 0.2,
            }
          : { maxZoom: 1, padding: 0.12 }),
      });
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [arranged, ids, sizes, fitView]);

  usePointedView(nodes, pointed);

  return {
    // Moved by a person (an event), not by fitting the view.
    moved: (event) => {
      if (event) view.current.touched = true;
    },
    // The button for the whole board: it stays whole.
    whole: () => {
      view.current.touched = true;
    },
  };
}

// Moves to a thing the kobold points at while the page is open.
function usePointedView(
  nodes: ThingNode[],
  pointed: { thing: string; times: number } | null,
): void {
  const { fitView } = useReactFlow<ThingNode>();
  const thing = pointed?.thing ?? null;
  const times = pointed?.times ?? 0;
  const there = thing !== null && nodes.some((n) => n.id === thing);
  const seen = useRef(times);
  useEffect(() => {
    if (times === seen.current) return;
    if (thing && there)
      void fitView({
        nodes: [{ id: thing }],
        duration: 600,
        maxZoom: 1,
        padding: 0.4,
      });
  }, [thing, times, there, fitView]);
}
