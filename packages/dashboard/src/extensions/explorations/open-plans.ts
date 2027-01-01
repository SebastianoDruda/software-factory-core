// Which explorations are open in the planning window, and which one shows. Kept
// while the browser tab is open, so a reload loses none.

import { useCallback, useEffect, useState } from "react";

import { post } from "@/api/client";
import { onJoinExploration } from "@/lib/join-exploration";

const KEPT = "kobble:open-plans";

type Open = { ids: string[]; at: string | null };

function kept(): string[] {
  try {
    const ids: unknown = JSON.parse(sessionStorage.getItem(KEPT) ?? "[]");
    return Array.isArray(ids)
      ? ids.filter((one) => typeof one === "string")
      : [];
  } catch {
    return [];
  }
}

// One taken away: the next one shows when it was the one that did.
function withoutOne({ ids, at }: Open, id: string): Open {
  const rest = ids.filter((one) => one !== id);
  return { ids: rest, at: at === id ? (rest[0] ?? null) : at };
}

export function useOpenPlans() {
  const [open, setOpen] = useState<Open>(() => ({ ids: kept(), at: null }));
  const { ids } = open;
  useEffect(() => {
    sessionStorage.setItem(KEPT, JSON.stringify(ids));
  }, [ids]);
  useEffect(
    () =>
      onJoinExploration((id) => {
        // Doodle takes its first look; one it began already goes on.
        post("/api/kobble/explorations/start", { id }).catch(() => undefined);
        setOpen((now) => ({
          ids: now.ids.includes(id) ? now.ids : [...now.ids, id],
          at: id,
        }));
      }),
    [],
  );
  const show = useCallback((at: string | null) => {
    setOpen((now) => ({ ...now, at }));
  }, []);
  const close = useCallback((id: string) => {
    setOpen((now) => withoutOne(now, id));
  }, []);
  return { ...open, show, close };
}
