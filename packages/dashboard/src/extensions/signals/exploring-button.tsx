// A ticket being explored with Doodle: how far that is; pressed, the planning
// window opens at it.

import { useTranslation } from "react-i18next";

import type { ExplorationRow } from "@/api/schemas/explorations";
import { StateMark, stateOf, stateWords } from "@/components/exploration-state";
import { Button } from "@/components/ui/button";
import { joinExploration } from "@/lib/join-exploration";

export function ExploringButton({ row }: Readonly<{ row: ExplorationRow }>) {
  const t = useTranslation().t;
  const state = stateOf(row);
  return (
    <Button
      size="sm"
      variant="ghost"
      className="flex-none"
      onClick={() => {
        joinExploration(row.id);
      }}
    >
      <StateMark state={state} />
      {stateWords(state, t)}
    </Button>
  );
}
