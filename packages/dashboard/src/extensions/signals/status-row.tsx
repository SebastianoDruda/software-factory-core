// One moving row that says what is being done now and by whom, with Stop while
// somebody works and Start now at rest. While bugs only wait to be tried out,
// Sieve rests and nothing moves, with Stop. At rest it says only when it last
// sorted, or what waits and when Sieve starts.

import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useState,
} from "react";
import { Trans, useTranslation } from "react-i18next";

import type { SortingView } from "@/api/schemas/signals";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { ActivityArt } from "./activity-art";
import { BoltName } from "./bolt-name";
import { sendPost } from "./send-post";
import { KoboldFaceOf } from "./sieve-bits";

// The time, looked at again every half minute, for "in 6 minutes".
function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 30_000);
    return () => {
      clearInterval(timer);
    };
  }, []);
  return now;
}

const BOLT = { bolt: <BoltName /> };

type Said = {
  who: "sorter" | "explorer";
  title: ReactNode;
  line: string | null;
  // What the button does: stop, or start (with its words).
  button: "stop" | "start" | "go" | null;
  // Nothing is at work, only waiting: Sieve rests.
  resting?: boolean;
};

// While somebody works: who, and what.
function useWorking({ auto, progress, doing: did }: SortingView): Said | null {
  const t = useTranslation().t;
  if (!auto.now) return null;
  const { doing, title, kind, waiting } = auto.now;
  if (doing === "waiting")
    return {
      who: "sorter",
      title: (
        <Trans
          i18nKey="signals.auto.waiting"
          count={waiting}
          components={BOLT}
        />
      ),
      line: null,
      button: "stop",
      resting: true,
    };
  if (doing === "sorting") {
    const done = progress
      ? t("signals.sieve.progress", { done: progress.done, of: progress.of })
      : "";
    return {
      who: "sorter",
      title: t("signals.auto.sorting"),
      line: [done, did ?? ""].filter(Boolean).join(" · "),
      button: "stop",
    };
  }
  let words: ReactNode = (
    <Trans i18nKey="signals.auto.sending" components={BOLT} />
  );
  if (doing === "trying") words = t("signals.auto.trying");
  if (doing === "planning")
    words =
      kind === "bug"
        ? t("signals.auto.planningFix")
        : t("signals.auto.planningWish");
  return {
    who: doing === "trying" ? "sorter" : "explorer",
    title: words,
    line: title,
    button: "stop",
  };
}

function useSaid(sorting: SortingView, news: number): Said | null {
  const { t, i18n } = useTranslation();
  const now = useNow();
  const busy = useWorking(sorting);
  const { auto, at } = sorting;
  const time = (iso: string) =>
    new Date(iso).toLocaleTimeString(i18n.language, {
      hour: "2-digit",
      minute: "2-digit",
    });
  if (busy) return busy;
  const who = "sorter" as const;
  if (auto.pausedUntil)
    return {
      who,
      title: t("signals.auto.paused"),
      line: t("signals.auto.pausedUntil", { time: time(auto.pausedUntil) }),
      button: "start",
    };
  const waiting = news + sorting.texts;
  if (waiting > 0) {
    const minutes = auto.startsAt
      ? Math.max(1, Math.ceil((Date.parse(auto.startsAt) - now) / 60_000))
      : null;
    return {
      who,
      title: t("signals.sieve.newSignals", { count: waiting }),
      line:
        minutes === null
          ? t("signals.auto.waits")
          : t("signals.auto.startsIn", { count: minutes }),
      button: minutes === null ? "go" : "start",
    };
  }
  if (!at && sorting.groups.length === 0) return null;
  const title = at
    ? t("signals.auto.lastSorted", { time: time(at) })
    : t("signals.auto.nothingSorted");
  return { who, title, line: null, button: "start" };
}

// How far Sieve is, as a thin bar along the row.
function ProgressBar({
  progress,
}: Readonly<{ progress: NonNullable<SortingView["progress"]> }>) {
  const t = useTranslation().t;
  const { done, of } = progress;
  const percent = of ? Math.min(100, Math.round((done / of) * 100)) : 0;
  return (
    <div
      role="progressbar"
      aria-label={t("signals.sieve.progressLabel")}
      aria-valuemin={0}
      aria-valuemax={of}
      aria-valuenow={done}
      className="absolute inset-x-0 bottom-0 h-[3px] bg-secondary"
    >
      <span
        className="block h-full bg-[#0f7f8c] motion-safe:transition-[width] motion-safe:duration-500"
        style={{ width: `${String(percent)}%` }}
      />
    </div>
  );
}

function Press({
  button,
  onSaid,
}: Readonly<{
  button: NonNullable<Said["button"]>;
  onSaid: (said: string) => void;
}>) {
  const t = useTranslation().t;
  const words = {
    stop: t("signals.sieve.stop"),
    start: t("signals.auto.startNow"),
    go: t("signals.sieve.go"),
  }[button];
  return (
    <Button
      size="sm"
      variant={button === "go" ? "blue" : "ring"}
      className="max-sm:ml-auto"
      onClick={() => sendPost(button === "stop" ? "stop" : "start", {}, onSaid)}
    >
      {words}
    </Button>
  );
}

// Who it is about, with the moving picture of what is being done.
function Faces({
  said,
  doing,
}: Readonly<{
  said: Said;
  doing: ComponentProps<typeof ActivityArt>["doing"] | null;
}>) {
  return (
    <span className="flex flex-none items-center gap-1.5">
      <KoboldFaceOf who={said.who} size={46} asleep={said.resting} />
      {doing && <ActivityArt doing={doing} />}
      {doing === "sending" && <KoboldFaceOf who="builder" size={38} />}
    </span>
  );
}

export function StatusRow({
  sorting,
  news,
  onSaid,
}: Readonly<{
  sorting: SortingView;
  // The new signals Sieve has not gone through.
  news: number;
  onSaid: (said: string) => void;
}>) {
  const t = useTranslation().t;
  const said = useSaid(sorting, news);
  if (!said) return null;
  // What moves: nothing while bugs only wait.
  const now = sorting.auto.now?.doing;
  const doing = now && now !== "waiting" ? now : null;
  const sending = doing === "sending";
  const { progress } = sorting;
  return (
    <section
      aria-label={t("signals.auto.label")}
      className="relative mb-3 flex flex-wrap items-center gap-x-3.5 gap-y-2 overflow-hidden rounded-[16px] border border-border bg-panel px-4 py-3.5"
    >
      <Faces said={said} doing={doing} />
      <div role="status" className="min-w-0 flex-1 basis-40">
        <p
          className={cn(
            "m-0 text-[15.5px] font-semibold break-words",
            doing && "motion-safe:animate-pulse",
          )}
        >
          {said.title}
        </p>
        {said.line && (
          <p className="m-0 line-clamp-2 text-[13.5px] break-words text-muted-foreground">
            {sending ? (
              <Trans i18nKey="signals.auto.takeBackUntil" components={BOLT} />
            ) : (
              said.line
            )}
          </p>
        )}
      </div>
      {said.button && <Press button={said.button} onSaid={onSaid} />}
      {doing === "sorting" && progress && <ProgressBar progress={progress} />}
    </section>
  );
}
