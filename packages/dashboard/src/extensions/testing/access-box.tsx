// Whether Mimic can use the apps: after Start, one box with a row for each
// app, then the people, then what else this computer needs; once all is
// there, one quiet line with Check again.

import { AppWindow, RefreshCw } from "lucide-react";
import { Fragment } from "react";
import { useTranslation } from "react-i18next";

import type { TestPersona } from "@/api/client";
import type { Access as State } from "@/api/schemas/testing";
import { ProblemBox } from "@/components/layout/problem-box";
import { CARD } from "@/components/page-bits";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/i18n/use-t";
import type { NeedProps } from "@/lib/page-module";
import { cn } from "@/lib/utils";

import { AppRow, usable } from "./access-app";
import { Line } from "./access-line";
import { People } from "./access-people";
import { Row } from "./access-row";
import { MimicHead } from "./mimic-head";
import type { Access } from "./use-access";

type Need = Parameters<NeedProps["children"]>[0];

export function AccessBox({
  state,
  personas,
  needs,
  access,
}: Readonly<{
  state: State;
  personas: TestPersona[];
  needs: React.ComponentType<NeedProps>[];
  access: Access;
}>) {
  // At most one extension needs something for Testing (the phone simulator).
  const [First] = needs;
  const draw = (need: Need) => (
    <Box state={state} personas={personas} access={access} need={need} />
  );
  return First ? <First>{draw}</First> : draw(null);
}

function Box({
  state,
  personas,
  access,
  need,
}: Readonly<{
  state: State;
  personas: TestPersona[];
  access: Access;
  need: Need;
}>) {
  const t = useTranslation().t;
  const locale = useLocale();
  const { apps, running } = state;
  const missing = missingIn(state, personas, need);
  if (!running && missing === 0) {
    const list = new Intl.ListFormat(locale, { type: "conjunction" });
    return (
      <Line access={access}>
        {t("testing.access.ready", {
          apps: list.format(apps.map((app) => app.name)),
          people: list.format(personas.map((one) => one.name)),
        })}
      </Line>
    );
  }
  const title = running
    ? t("testing.access.looking")
    : t("testing.access.missing", { count: missing });
  return (
    <section aria-label={title} className={cn(CARD, "mt-3 grid gap-5 p-6")}>
      <BoxHead state={state} title={title} />
      {access.problem && (
        <ProblemBox title={t("testing.access.failed")} text={access.problem} />
      )}
      <ol className="grid gap-3 border-t border-border-soft pt-5 text-[13px]">
        {apps.length === 0 && (
          <Row
            sign="yours"
            icon={<AppWindow aria-hidden />}
            name={t("testing.access.noApp")}
          />
        )}
        {apps.map((app) => (
          <AppRow key={app.id} app={app} state={state} access={access} />
        ))}
        <People state={state} personas={personas} access={access} />
        {need && <Fragment key="need">{need.row}</Fragment>}
      </ol>
      {!running && (
        <Button
          size="pill-sm"
          variant="outline"
          className="w-fit"
          busy={access.busy}
          onClick={access.check}
        >
          <RefreshCw aria-hidden />
          {t("testing.access.again")}
        </Button>
      )}
    </section>
  );
}

// How many things are still missing for a test.
function missingIn(state: State, personas: TestPersona[], need: Need): number {
  const apps =
    state.apps.length === 0
      ? 1
      : state.apps.filter((app) => !usable(app)).length;
  return apps + (personas.length === 0 ? 1 : 0) + (need?.missing ? 1 : 0);
}

function BoxHead({ state, title }: Readonly<{ state: State; title: string }>) {
  const t = useTranslation().t;
  return (
    <div className="flex flex-wrap items-start gap-4">
      <MimicHead size={48} />
      <div className="grid min-w-0 flex-1 basis-56 gap-1">
        <h2 className="text-[17px] leading-snug font-semibold">{title}</h2>
        {state.running && (
          <p
            aria-live="polite"
            className="max-w-[62ch] text-[13px] leading-relaxed text-muted-foreground"
          >
            {state.waiting
              ? t("testing.access.waiting")
              : t("testing.access.madeUp")}
          </p>
        )}
      </div>
    </div>
  );
}
