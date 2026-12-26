// The Live tab of a card's panel, there only while an agent works on the card
// and the tab the panel opens on: the stage line (the steps of the card's
// line, the one it is on lit up, and what that step does), then Bolt's face with "Bolt is working on it" (Mimic's while it tries the
// card) over the dark
// step-by-step trace (no box around it), then one row: Pause on the left,
// "See where it is on the line" on the right.

import { Workflow } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { useActivity } from "@/api/activity";
import type { CardPanel, FactoryCard } from "@/api/schemas/factory";
import { AgentTrace } from "@/components/agent-trace";

import { BOLT_NAME, BoltFace } from "./bolt";
import { CardControls } from "./card-controls";
import { MimicTrying } from "./mimic";
import { StageLine } from "./stage-row";
import { mimicTries } from "./trying";
import { useFlow } from "./use-flow";

export function Live({
  panel,
  card,
  trace,
  onSent,
}: Readonly<{
  panel: CardPanel;
  card: FactoryCard | null;
  // What the board last read of the agent's steps.
  trace: string[];
  onSent: () => unknown;
}>) {
  const t = useTranslation().t;
  const trying = mimicTries(card?.sign, useFlow());
  const steps = useActivity(panel.number)?.steps ?? trace;
  return (
    <div className="grid gap-5">
      {card?.sign && (
        <StageLine number={panel.number} sign={card.sign} line={panel.line} />
      )}
      <section className="grid gap-3">
        <Who trying={trying} />
        <AgentTrace steps={steps} live />
      </section>
      <div className="flex items-center justify-between gap-3">
        <CardControls
          panel={panel}
          builtBy={card?.builtBy ?? null}
          onSent={onSent}
        />
        <Link
          to={`/factory/flow?card=${String(panel.number)}`}
          className="ml-auto inline-flex items-center gap-1.5 text-xs font-medium text-wash-foreground hover:underline"
        >
          <Workflow aria-hidden className="size-3.5" />
          {t("factory.flow.seeRun")}
        </Link>
      </div>
    </div>
  );
}

// Who is at work on the card.
function Who({ trying }: Readonly<{ trying: boolean }>) {
  const t = useTranslation().t;
  if (trying) return <MimicTrying size={26} />;
  return (
    <p className="flex items-center gap-2 text-[13px] font-medium">
      <BoltFace size={26} className="motion-safe:animate-bob" />
      {t("factory.panel.working", { name: BOLT_NAME })}
    </p>
  );
}
