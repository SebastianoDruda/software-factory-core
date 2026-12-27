// What shipping does, step by step, folded shut until asked.

import { ChevronRight, Plug } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { ReleasesView } from "@/api/client";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

import { useAction } from "./actions";
import { LOOK_PATH } from "./connect-line";

type Connected = Extract<ReleasesView, { connected: true }>;

export function WhatHappens({ view }: Readonly<{ view: Connected }>) {
  const t = useTranslation().t;
  const { coming, runs, hook } = view;
  const steps = [
    ...(coming.raises
      ? [t("releases.steps.raise", { number: coming.next })]
      : []),
    t("releases.steps.github"),
    ...runs.map((run) => t("releases.steps.run", { name: run.name })),
    ...(hook ? [t("releases.steps.hook")] : []),
  ];
  return (
    <Collapsible className="group grid gap-3">
      <CollapsibleTrigger className="flex w-fit items-center gap-1.5 text-[13px] font-medium text-muted-foreground hover:text-foreground">
        <ChevronRight
          aria-hidden
          className="size-4 flex-none transition-transform group-data-[state=open]:rotate-90"
        />
        {t("releases.whatHappens", { count: steps.length })}
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ol className="grid list-decimal gap-1.5 pl-10 text-[13px]">
          {steps.map((step) => (
            <li key={step} className="break-words">
              {step}
            </li>
          ))}
        </ol>
        {view.connect.offer && <ConnectScript />}
      </CollapsibleContent>
    </Collapsible>
  );
}

function ConnectScript() {
  const t = useTranslation().t;
  const action = useAction();
  return (
    <div className="grid gap-1 pt-2 pl-5 text-[13px]">
      <Button
        size="sm"
        variant="ghost"
        className="w-fit text-muted-foreground"
        disabled={action.working}
        onClick={() => {
          action.ask(LOOK_PATH, {});
        }}
      >
        <Plug aria-hidden />
        {t("releases.connect.button")}
      </Button>
      {action.said && <p className="text-destructive">{action.said}</p>}
    </div>
  );
}
