// Signals with Sieve: the title with the Sieve and Add buttons, the source
// chips, the one row that says what is being done now (status-row.tsx), the
// two switches, and the clear bugs ready for Bolt. Then the planned tickets
// and the others in their groups (sieve-things.tsx).

import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";

import type { SignalRow, SignalsView } from "@/api/client";
import { Button } from "@/components/ui/button";
import { KoboldHead } from "@/components/kobold-face";
import { ProblemBox } from "@/components/layout/problem-box";
import { KOBOLDS } from "@/lib/kobolds";

import { AddButton } from "./add-button";
import { InterviewRows } from "./interview-rows";
import { LearnedLines } from "./learned-lines";
import { ReadyRow } from "./ready-row";
import { SievePanel } from "./sieve-panel";
import { Things } from "./sieve-things";
import { SourceChips } from "./source-chips";
import type { Handed } from "./use-handed";
import { StatusRow } from "./status-row";
import { Switches } from "./switches";

const sieve = KOBOLDS.find((kobold) => kobold.id === "sorter");

function SieveHead({
  right,
  onPanel,
  onAdd,
}: Readonly<{ right: ReactNode; onPanel: () => void; onAdd: () => void }>) {
  const t = useTranslation().t;
  return (
    <header className="mb-4 flex flex-wrap items-center gap-2">
      {/* Never narrower than its word: what no longer fits beside it wraps. */}
      <h1 className="m-0 flex-1 text-[22px] font-semibold tracking-[-0.01em]">
        {t("shell.pages.signals")}
      </h1>
      {right}
      <Button variant="ghost" onClick={onPanel}>
        <KoboldHead size={18} hat={sieve?.hat} color={sieve?.color} />
        {t("signals.sieve.name")}
      </Button>
      <AddButton onClick={onAdd} />
    </header>
  );
}

export function SieveView({
  data,
  handed,
  right,
  below,
  onAdd,
  onSaid,
}: Readonly<{
  data: SignalsView;
  // The tickets given to Bolt while the page is open.
  handed: readonly Handed[];
  // The live app's sync line, when there is one.
  right?: ReactNode;
  // What the page says under it (before launch: the personas in a test).
  below?: ReactNode;
  // Opens the popup that puts something in for Sieve to read.
  onAdd: () => void;
  onSaid: (said: string) => void;
}>) {
  const t = useTranslation().t;
  const { sorting } = data;
  const [source, setSource] = useState<SignalRow["source"] | null>(null);
  const [panel, setPanel] = useState(false);
  const byId = new Map(data.signals.map((one) => [one.id, one]));
  const waiting = new Set(sorting.unsorted);
  const [asked, setAsked] = useState<string | null>(null);
  const shown = () => {
    setAsked(null);
  };
  const onTickets = sorting.groups.flatMap((group) =>
    group.signals.flatMap((id) => byId.get(id) ?? []),
  );
  return (
    <div className="mx-auto w-full max-w-[700px] min-w-0">
      <SieveHead
        right={right}
        onPanel={() => {
          setPanel(true);
        }}
        onAdd={onAdd}
      />
      <SourceChips signals={onTickets} source={source} onPick={setSource} />
      {sorting.problem && (
        <ProblemBox title={t("signals.sieve.failed")} text={sorting.problem} />
      )}
      <InterviewRows data={data} onSaid={onSaid} />
      <StatusRow
        sorting={sorting}
        news={data.signals.filter((one) => waiting.has(one.id)).length}
        onSaid={onSaid}
      />
      <Switches auto={sorting.auto} onSaid={onSaid} />
      <LearnedLines learned={sorting.learned} onSaid={onSaid} />
      <ReadyRow
        sorting={sorting}
        onOpen={(id) => {
          // Its ticket may be of a source that is not picked.
          setSource(null);
          setAsked(id);
        }}
        onSaid={onSaid}
      />
      <Things
        sorting={sorting}
        byId={byId}
        handed={handed}
        source={source}
        asked={asked}
        onShown={shown}
        onSaid={onSaid}
      />
      {below}
      <SievePanel
        sorting={sorting}
        byId={byId}
        open={panel}
        onOpenChange={setPanel}
        onSaid={onSaid}
      />
    </div>
  );
}
