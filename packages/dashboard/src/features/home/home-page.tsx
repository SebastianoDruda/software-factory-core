// Home, the first page: an overview of widgets the extensions bring (Needs
// you, the open explorations, the factory's week, the last signals and more
// the team adds). The team arranges it; one Home for everybody.

import { Check, LayoutGrid, Plus, RotateCcw } from "lucide-react";
import type { TFunction } from "i18next";
import { type ComponentType, type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

import type { FactoryState } from "@/api/client";
import { Confirm } from "@/components/confirm";
import { PageHead } from "@/components/layout/page-head";
import { ProblemBox } from "@/components/layout/problem-box";
import { Button } from "@/components/ui/button";
import { type Layout, offeredOf, shownOf, START } from "@/lib/home-layout";
import { type HomeInput, waitingOf } from "@/lib/home-view";
import type { HomeRead } from "@/lib/page-module";

import { Arranged } from "./arranged";
import { SystemWidget } from "./system-block";
import { TeamBlock } from "./team-block";
import { useHomeInput, useHomeLayout } from "./use-home-layout";

// The blocks the installed extensions bring (featureBlocks), each by its id,
// are drawn from what Home has read. The app hands them to Home
// (app/extensions.ts), so Home never imports an extension.
export function HomePage({
  state,
  featureBlocks,
  actions,
}: Readonly<{
  state: FactoryState;
  featureBlocks: (read: Omit<HomeRead, "rows">) => Record<string, ReactNode>;
  // The buttons the extensions put beside the title.
  actions: ComponentType[];
}>) {
  const t = useTranslation().t;
  const { layout, change, loaded, problemKeeping } = useHomeLayout(
    state.addOns,
  );
  const { input, read } = useHomeInput(state);
  const [arranging, setArranging] = useState(false);
  const [adding, setAdding] = useState(false);
  const [resetting, setResetting] = useState(false);
  useEscapeEnds(arranging && !adding && !resetting, setArranging);
  // Widgets are shown once what they show is read, so none of them grows or
  // moves after it appears.
  const ready = loaded && read;
  const { blocks, drawn } = widgetsOf(state, input, layout, featureBlocks, t);
  return (
    <>
      <PageHead
        title={t("shell.pages.home")}
        actions={
          <Actions
            arranging={arranging}
            actions={actions}
            onArrange={setArranging}
            onAdd={() => {
              setAdding(true);
            }}
            onReset={() => {
              setResetting(true);
            }}
          />
        }
      />
      {state.work?.problem && (
        <ProblemBox title={t("home.boardProblem")} text={state.work.problem} />
      )}
      {problemKeeping && (
        <p role="alert" className="text-[13px] text-destructive">
          {t("home.arrange.notKept")}
        </p>
      )}
      {ready && (
        <Arranged
          blocks={blocks}
          layout={layout}
          onChange={change}
          addOns={state.addOns}
          offered={drawn}
          editing={arranging}
          adding={adding}
          onAdding={setAdding}
        />
      )}
      <Confirm
        question={
          resetting && arranging
            ? {
                title: t("home.arrange.resetTitle"),
                lines: [t("home.arrange.resetText")],
                yes: t("home.arrange.resetYes"),
                onYes: () => {
                  change(START);
                },
              }
            : null
        }
        onClose={() => {
          setResetting(false);
        }}
      />
    </>
  );
}

// What each widget shows, by its block's id, and the ones that can be drawn:
// the extensions', the core's System and the team's own.
function widgetsOf(
  state: FactoryState,
  input: HomeInput,
  layout: Layout,
  featureBlocks: (read: Omit<HomeRead, "rows">) => Record<string, ReactNode>,
  t: TFunction,
) {
  const offered = offeredOf(state.addOns);
  const tiles = shownOf(layout, offered).includes("exploring");
  const waiting = waitingOf(input, { tiles }, t);
  const blocks: Record<string, ReactNode> = {
    ...featureBlocks({ state, input, waiting }),
    system: <SystemWidget state={state} />,
    // The widgets the team's own extensions describe.
    ...Object.fromEntries(
      state.addOns
        .flatMap((addOn) => addOn.screens.blocks)
        .map((view) => [view.id, <TeamBlock key={view.id} view={view} />]),
    ),
  };
  const drawn = new Set([...offered].filter((id) => id in blocks));
  return { blocks, drawn };
}

// On the title line: Arrange quietly beside what the extensions put there;
// while arranging, Reset layout and Add a widget come before Done.
function Actions({
  arranging,
  actions,
  onArrange,
  onAdd,
  onReset,
}: Readonly<{
  arranging: boolean;
  actions: ComponentType[];
  onArrange: (arranging: boolean) => void;
  onAdd: () => void;
  onReset: () => void;
}>) {
  const t = useTranslation().t;
  if (!arranging)
    return (
      <>
        <Button
          variant="ghost"
          className="text-muted-foreground"
          onClick={() => {
            onArrange(true);
          }}
        >
          <LayoutGrid aria-hidden />
          {t("home.arrange.arrange")}
        </Button>
        {actions.map((Action, at) => (
          <Action key={at} />
        ))}
      </>
    );
  return (
    <>
      <Button
        variant="ghost"
        className="text-muted-foreground"
        onClick={onReset}
      >
        <RotateCcw aria-hidden />
        {t("home.arrange.reset")}
      </Button>
      <Button variant="ring" onClick={onAdd}>
        <Plus aria-hidden />
        {t("home.arrange.add")}
      </Button>
      <Button
        onClick={() => {
          onArrange(false);
        }}
      >
        <Check aria-hidden />
        {t("home.arrange.done")}
      </Button>
    </>
  );
}

// Escape ends arranging, as Done does; while a dialog of it is open, Escape
// closes the dialog first.
function useEscapeEnds(on: boolean, set: (arranging: false) => void): void {
  useEffect(() => {
    if (!on) return;
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) set(false);
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
    };
  }, [on, set]);
}
