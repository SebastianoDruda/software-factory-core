// The Sieve button's panel: the agents' panel with Sieve's files and, under
// its tools, what came of the last round, with What went where folded, and
// the things that are only on this computer.

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import { useRead } from "@/api/query";
import type { SignalRow } from "@/api/client";
import type { SortingView } from "@/api/schemas/signals";
import { agentFileSchema, AgentPanel } from "@/components/agent-panel";
import { SourceIcon } from "@/components/page-bits";

import { ByItselfSwitch } from "./by-itself";
import { PutOnBoard } from "./put-on-board";
import { resultOf } from "./result-words";
import { SieveFace } from "./sieve-bits";
import { arrangeWith } from "./use-arrange";
import { WentList } from "./went-list";

const filesSchema = z.object({ files: z.array(agentFileSchema) });

export function SievePanel({
  sorting,
  byId,
  open,
  onOpenChange,
  onSaid,
}: Readonly<{
  sorting: SortingView;
  byId: Map<string, SignalRow>;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaid: (said: string) => void;
}>) {
  const t = useTranslation().t;
  const { data } = useRead(
    open ? "/api/kobble/signals/sieve" : null,
    filesSchema,
  );
  return (
    <AgentPanel
      face={<SieveFace />}
      name={t("signals.sieve.name")}
      about={t("signals.sieve.panel.about")}
      files={data?.files ?? []}
      open={open}
      onOpenChange={onOpenChange}
    >
      <ByItselfSwitch on={sorting.byItself.on} onSaid={onSaid} />
      {sorting.last.length > 0 && (
        <section>
          <h3 className="m-0 mb-1.5 text-[14px] font-semibold">
            {t("signals.sieve.panel.last")}
          </h3>
          <p className="m-0">{resultOf(sorting.last, t)}</p>
          <WentWhere sorting={sorting} byId={byId} onSaid={onSaid} />
        </section>
      )}
      <PutOnBoard groups={sorting.groups} byId={byId} onSaid={onSaid} />
    </AgentPanel>
  );
}

// Each signal of the last round, with where it went and a way to move it.
function WentWhere({
  sorting,
  byId,
  onSaid,
}: Readonly<{
  sorting: SortingView;
  byId: Map<string, SignalRow>;
  onSaid: (said: string) => void;
}>) {
  const t = useTranslation().t;
  const [open, setOpen] = useState(false);
  return (
    <details
      open={open}
      onToggle={(event) => {
        setOpen(event.currentTarget.open);
      }}
    >
      <summary className="cursor-pointer py-1 font-medium text-blue">
        {t("signals.sieve.wentWhere")}
      </summary>
      {open && (
        <WentList
          sorting={sorting}
          byId={byId}
          arrange={arrangeWith(onSaid)}
          icon={(source) => <SourceIcon source={source} size={22} />}
        />
      )}
    </details>
  );
}
