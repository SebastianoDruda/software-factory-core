// The interviews Sieve has not read yet, as rows at the top of the list, in
// the look of Sieve's own: what happens now, moving, with how far it is (the
// download, the minutes written down) or else the time so far; or why it
// failed. Once read, their things are in the list and the row is gone.

import type { TFunction } from "i18next";
import { LoaderCircle } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { InterviewView } from "@/api/client";
import { SourceIcon } from "@/components/page-bits";
import { useNow } from "@/hooks/use-now";
import { clockOf } from "@/lib/clock-of";

import { BusyRow } from "./busy-row";

type Doing = NonNullable<InterviewView["doing"]>;

const GB = 1e9;

// How far it is, when both sides are known.
function farOf(
  doing: Doing | null,
): { step: Doing["step"]; done: number; of: number } | null {
  if (!doing?.of || doing.done === null) return null;
  return { step: doing.step, done: doing.done, of: doing.of };
}

// What it is doing now, in words.
function nowWords(one: InterviewView, t: TFunction, language: string): string {
  const far = farOf(one.doing);
  if (far?.step === "downloading") {
    const gb = new Intl.NumberFormat(language, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
    return t("signals.interview.downloaded", {
      done: gb.format(far.done / GB),
      of: gb.format(far.of / GB),
    });
  }
  if (far?.step === "transcribing") {
    const minutes = Math.max(1, Math.round(far.of / 60));
    return t("signals.interview.transcribed", {
      done: Math.min(minutes, Math.floor(far.done / 60)),
      count: minutes,
    });
  }
  const step =
    one.doing?.step ?? (one.state === "read" ? "reading" : one.state);
  return t(`signals.interview.${step === "failed" ? "waiting" : step}`);
}

function whyWords(one: InterviewView, t: TFunction): string {
  if (!one.why) return one.problem ?? "";
  if (one.why === "no-ffmpeg" || one.why === "no-whisper")
    return t(`signals.interview.why.${one.why}.${one.system}`);
  return t(`signals.interview.why.${one.why}`);
}

// The time so far, beside a turning sign: for what cannot say how far it is.
function SoFar({ since }: Readonly<{ since: string | null }>) {
  const t = useTranslation().t;
  const time = clockOf(since, useNow());
  return (
    <span className="flex items-center gap-2 text-[13px] whitespace-nowrap text-muted-foreground tabular-nums">
      <LoaderCircle aria-hidden className="size-4 motion-safe:animate-spin" />
      {time && t("signals.interview.soFar", { time })}
    </span>
  );
}

function InterviewRow({ one }: Readonly<{ one: InterviewView }>) {
  const { t, i18n } = useTranslation();
  const failed = one.state === "failed";
  const far = failed ? null : farOf(one.doing);
  const words = failed
    ? `${t("signals.interview.failed")} ${whyWords(one, t)}`
    : nowWords(one, t, i18n.language);
  return (
    <BusyRow
      face={<SourceIcon source="interview" size={30} />}
      end={!failed && !far && <SoFar since={one.doing?.since ?? null} />}
      line={
        far && { done: far.done, of: far.of, label: t("signals.interview.far") }
      }
    >
      <span className="block truncate text-[14px] font-medium">
        {one.title}
      </span>
      <span
        aria-live="polite"
        className={
          failed
            ? "block text-[12.5px] break-words text-type-bug"
            : "block text-[12.5px] text-muted-foreground motion-safe:animate-pulse"
        }
      >
        {words}
      </span>
    </BusyRow>
  );
}

export function InterviewRows({
  interviews,
  sorting,
}: Readonly<{ interviews: InterviewView[]; sorting: boolean }>) {
  // One that was stopped before being read waits with the rest, in the stack.
  const going = interviews.filter(
    (one) => one.state !== "read" && (sorting || one.state !== "reading"),
  );
  if (going.length === 0) return null;
  return (
    <div className="mb-3">
      {going.map((one) => (
        <InterviewRow key={one.id} one={one} />
      ))}
    </div>
  );
}
