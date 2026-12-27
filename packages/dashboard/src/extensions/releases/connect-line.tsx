// Parcel's line under the next version, about the way the project deploys
// already: looking for it, asking whether Ship should run it, or that there
// is none, with a text to set one up. Only a press starts the looking.

import { LoaderCircle, RotateCw } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import type { ReleasesView } from "@/api/client";
import { CARD } from "@/components/page-bits";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/copy-button";
import { useLocale } from "@/i18n/use-t";
import { cardPath } from "@/lib/routes";
import { cn } from "@/lib/utils";

import { useAction } from "./actions";
import { ParcelHead } from "./parcel-head";

type Connected = Extract<ReleasesView, { connected: true }>;
type Line = NonNullable<Connected["connect"]["line"]>;
type Script = Extract<Line, { kind: "script" }>;
type Action = ReturnType<typeof useAction>;

export const LOOK_PATH = "/api/releases/connect";

export function ConnectLine({ line }: Readonly<{ line: Line }>) {
  const action = useAction();
  return (
    <section
      className={cn(CARD, "flex items-start gap-4 p-5 text-[13px]")}
      aria-live="polite"
    >
      <ParcelHead size={36} />
      <div className="grid min-w-0 flex-1 gap-2">
        <Said line={line} action={action} />
        {action.said && <p className="text-destructive">{action.said}</p>}
      </div>
    </section>
  );
}

function Said({ line, action }: Readonly<{ line: Line; action: Action }>) {
  const t = useTranslation().t;
  if (line.kind === "script") return <Question script={line} action={action} />;
  if (line.kind === "looking")
    return (
      <p role="status" className="flex items-center gap-2 py-2">
        <LoaderCircle aria-hidden className="size-4 flex-none animate-spin" />
        {t("releases.connect.looking")}
      </p>
    );
  if (line.kind === "card")
    return (
      <p className="py-2">
        <Link
          className="font-medium underline underline-offset-2"
          to={cardPath(line.card)}
        >
          {t("releases.connect.card", { number: line.card })}
        </Link>{" "}
        {t("releases.connect.cardThen")}
      </p>
    );
  if (line.kind === "nothing")
    return (
      <Row text={t("releases.connect.nothing")}>
        <CopyButton
          small
          text={t("releases.connect.startingText")}
          label={t("releases.connect.copy")}
          words={t("releases.connect.copy")}
        />
      </Row>
    );
  return (
    <Row text={t("releases.connect.failed")}>
      <Button
        size="sm"
        variant="ring"
        disabled={action.working}
        onClick={() => {
          action.ask(LOOK_PATH, {});
        }}
      >
        <RotateCw aria-hidden />
        {t("releases.connect.again")}
      </Button>
    </Row>
  );
}

function Row({
  text,
  children,
}: Readonly<{ text: string; children: ReactNode }>) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-0.5">
      <p className="min-w-0 flex-1 basis-56">{text}</p>
      {children}
    </div>
  );
}

function Question({
  script,
  action,
}: Readonly<{ script: Script; action: Action }>) {
  const t = useTranslation().t;
  const locale = useLocale();
  const answer = (answer: "yes" | "no") => () => {
    action.ask(`${LOOK_PATH}/answer`, { answer });
  };
  return (
    <>
      <p className="font-medium">
        {script.says[locale]} {t("releases.connect.shouldShip")}
      </p>
      {script.today && (
        <p>
          {script.today[locale]} {t("releases.connect.changes")}
        </p>
      )}
      <code className="w-fit max-w-full rounded-md bg-muted px-2 py-1 text-xs break-all">
        {script.command}
      </code>
      <div className="flex gap-2 pt-1">
        <Button
          size="sm"
          variant="ring"
          disabled={action.working}
          onClick={answer("yes")}
        >
          {t("releases.connect.yes")}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={action.working}
          onClick={answer("no")}
        >
          {t("releases.connect.no")}
        </Button>
      </div>
    </>
  );
}
