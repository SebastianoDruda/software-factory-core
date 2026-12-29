// Run the checks on a card in Review: the button in the review box, the line
// that says Mimic is trying it (with Stop), and on each open line of the page
// Run this check, what it needs, or the owner's own Works and Doesn't work.

import { FlaskConical } from "lucide-react";
import { createContext, use, useState } from "react";
import { useTranslation } from "react-i18next";

import { messageOf, post } from "@/api/client";
import type { CardPanel, FactoryCard } from "@/api/schemas/factory";
import { Button } from "@/components/ui/button";

import { MimicFace } from "./mimic";

type Line = NonNullable<CardPanel["page"]>["lines"][number];
type Kind = NonNullable<CardPanel["openLines"]>["kind"];
export type OpenRun = NonNullable<FactoryCard["openRun"]>;

const isOpen = (line: Line) =>
  line.result === "partly" || line.result === "untried";

// Whether Mimic may try the line here (as the server decides it, too).
const canTry = (line: Line, kind: Kind) =>
  isOpen(line) && !line.person && (!line.needs || line.needs === kind);

export const runnable = (panel: CardPanel) =>
  panel.page?.lines.filter((line) =>
    canTry(line, panel.openLines?.kind ?? null),
  ) ?? [];

// The kinds of computer the open lines that cannot run here need.
export const neededElsewhere = (panel: CardPanel) => [
  ...new Set(
    (panel.page?.lines ?? [])
      .filter((line) => isOpen(line) && !line.person)
      .flatMap((line) =>
        line.needs && line.needs !== panel.openLines?.kind ? [line.needs] : [],
      ),
  ),
];

// The buttons of a run: start (all or one line), stop, and the owner's word.
export function useOpenLines(number: number, onSent: () => unknown) {
  const [problem, setProblem] = useState<string | null>(null);
  const send = async (path: string, body: object) => {
    try {
      await post(path, { number, ...body });
      setProblem(null);
      post("/api/work/refresh").catch(() => undefined);
      await onSent();
      return true;
    } catch (error) {
      setProblem(messageOf(error));
      return false;
    }
  };
  return {
    problem,
    run: (line?: string) =>
      send("/api/kobble/factory/open-lines", line ? { line } : {}),
    stop: () => send("/api/kobble/factory/open-lines/stop", {}),
    own: (line: string, works: boolean) =>
      send("/api/kobble/factory/open-lines/result", { line, works }),
  };
}

export type OpenLinesActions = {
  panel: CardPanel;
  actions: ReturnType<typeof useOpenLines>;
};

// The card's open lines can be acted on: none on a card that is not in Review.
export const OpenLinesContext = createContext<OpenLinesActions | null>(null);

export function RunButton({ onRun }: Readonly<{ onRun: () => unknown }>) {
  const t = useTranslation().t;
  return (
    <Button size="sm" variant="ring" onClick={onRun}>
      <MimicFace size={16} />
      {t("factory.review.open.run")}
    </Button>
  );
}

// "Mimic is trying 4 things on this Mac", calm, with Stop on the computer
// that runs it.
export function TryingLine({
  run,
  kind,
  onStop,
}: Readonly<{
  run: OpenRun;
  kind: Kind;
  onStop?: () => unknown;
}>) {
  const t = useTranslation().t;
  const { count, computer, phase } = run;
  // Ending the run takes a while: the press shows at once.
  const [stopping, setStopping] = useState(false);
  const words = () => {
    if (computer !== null)
      return t("factory.review.open.runningThere", { count, computer });
    if (phase === "waiting") return t("factory.review.open.waiting", { count });
    return kind === "mac"
      ? t("factory.review.open.runningMac", { count })
      : t("factory.review.open.running", { count });
  };
  return (
    <p
      role="status"
      className="flex w-full flex-wrap items-center gap-2 text-[13px]"
    >
      <MimicFace size={20} className="flex-none motion-safe:animate-bob" />
      <span className="min-w-0 flex-1 break-words">{words()}</span>
      {computer === null && onStop && (
        <Button
          size="sm"
          variant="ring"
          disabled={stopping}
          onClick={async () => {
            setStopping(true);
            // Not sent: it can be pressed again.
            if ((await onStop()) === false) setStopping(false);
          }}
        >
          {t("factory.review.open.stop")}
        </Button>
      )}
    </p>
  );
}

// Where a line that was tried after the card was built was seen.
export function SeenLine({
  seen,
}: Readonly<{ seen: NonNullable<Line["seen"]> }>) {
  const t = useTranslation().t;
  const here = use(OpenLinesContext)?.panel.openLines?.computer;
  const { computer, kind, by, commit, changed } = seen;
  const owner = by === "owner";
  const where = () => {
    if (computer !== here)
      return owner
        ? t("factory.review.open.seen.ownerThere", { computer })
        : t("factory.review.open.seen.there", { computer });
    if (kind === "mac")
      return owner
        ? t("factory.review.open.seen.ownerMac")
        : t("factory.review.open.seen.mac");
    return owner
      ? t("factory.review.open.seen.ownerHere")
      : t("factory.review.open.seen.here");
  };
  const at = () => {
    if (!commit) return "";
    return changed
      ? t("factory.review.open.seen.changed", { commit })
      : t("factory.review.open.seen.commit", { commit });
  };
  return (
    <p className="text-xs text-muted-foreground">
      {[where(), at()].filter(Boolean).join(", ")}
    </p>
  );
}

// Under an open line: what it needs, or what can be done with it here.
export function LineActions({ line }: Readonly<{ line: Line }>) {
  const t = useTranslation().t;
  const found = use(OpenLinesContext);
  if (!found || !isOpen(line)) return null;
  const { panel, actions } = found;
  const { kind, run } = panel.openLines ?? { kind: null, run: null };
  if (line.person)
    return (
      <div className="grid gap-2">
        <p>{t("factory.review.open.person")}</p>
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="ring"
            disabled={run !== null}
            onClick={() => actions.own(line.text, true)}
          >
            {t("factory.review.open.works")}
          </Button>
          <Button
            size="sm"
            variant="ring"
            disabled={run !== null}
            onClick={() => actions.own(line.text, false)}
          >
            {t("factory.review.open.failed")}
          </Button>
        </div>
      </div>
    );
  if (line.needs && line.needs !== kind)
    return <p>{t(`factory.review.open.needs.${line.needs}`)}</p>;
  if (run) return null;
  return (
    <Button
      size="sm"
      variant="ring"
      className="w-fit"
      onClick={() => actions.run(line.text)}
    >
      <FlaskConical aria-hidden />
      {t("factory.review.open.runLine")}
    </Button>
  );
}
