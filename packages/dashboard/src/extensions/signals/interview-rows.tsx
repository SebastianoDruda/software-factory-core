// The interviews Sieve has not read yet, as rows at the top of the list, in
// the look of Sieve's own: what happens now, moving, with how far it is (the
// download, the minutes written down) or else the time so far; or why it
// failed, with an X to remove it. Once read, their things are in the list and
// the row is gone.

import { LoaderCircle, Trash2, X } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import {
  type InterviewView,
  messageOf,
  post,
  type SignalsView,
} from "@/api/client";
import { Confirm, type Question } from "@/components/confirm";
import { SourceIcon } from "@/components/page-bits";
import { Button } from "@/components/ui/button";
import { useNow } from "@/hooks/use-now";
import { clockOf } from "@/lib/clock-of";
import { farOf, nowWords, whyWords } from "@/lib/interview-words";

import { BusyRow } from "./busy-row";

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

// The X on a failed one. It asks once: what goes cannot be brought back.
function Remove({
  one,
  onSaid,
}: Readonly<{ one: InterviewView; onSaid: (said: string) => void }>) {
  const t = useTranslation().t;
  const [asked, setAsked] = useState<Question | null>(null);
  const label = t("signals.interview.remove.label", { title: one.title });
  const ask = () => {
    setAsked({
      title: t("signals.interview.remove.title", { title: one.title }),
      lines: [
        t(`signals.interview.remove.gone.${one.file ? "file" : "text"}`),
        ...(one.signals > 0 ? [t("signals.interview.remove.stay")] : []),
      ],
      yes: t(`signals.interview.remove.yes.${one.medium}`),
      icon: <Trash2 aria-hidden />,
      onYes: () =>
        post("/api/kobble/interviews/remove", { id: one.id }).catch(
          (error: unknown) => {
            onSaid(messageOf(error));
          },
        ),
    });
  };
  return (
    <>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={label}
        title={label}
        className="text-faint"
        onClick={ask}
      >
        <X aria-hidden />
      </Button>
      <Confirm
        question={asked}
        onClose={() => {
          setAsked(null);
        }}
      />
    </>
  );
}

function InterviewRow({
  one,
  onSaid,
}: Readonly<{ one: InterviewView; onSaid: (said: string) => void }>) {
  const { t, i18n } = useTranslation();
  const failed = one.state === "failed";
  const far = failed ? null : farOf(one.doing);
  const words = failed
    ? `${t("signals.interview.failed")} ${whyWords(one, t)}`
    : nowWords(one, t, i18n.language);
  return (
    <BusyRow
      face={<SourceIcon source="interview" size={30} />}
      end={
        failed ? (
          <Remove one={one} onSaid={onSaid} />
        ) : (
          !far && <SoFar since={one.doing?.since ?? null} />
        )
      }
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
  data,
  onSaid,
}: Readonly<{ data: SignalsView; onSaid: (said: string) => void }>) {
  // One that was stopped before being read waits with the rest, in the stack.
  const going = data.interviews.filter(
    (one) =>
      one.state !== "read" && (data.sorting.sorting || one.state !== "reading"),
  );
  if (going.length === 0) return null;
  return (
    <div className="mb-3">
      {going.map((one) => (
        <InterviewRow key={one.id} one={one} onSaid={onSaid} />
      ))}
    </div>
  );
}
