// The way picked, with the others beside it by name: its sketch on the left and
// its small questions on the right, the suggested answers taken until another
// is tapped. The sketch shows the question answered last.

import { Check } from "lucide-react";
import { useState } from "react";

import { SuggestedBadge } from "@/components/suggested";
import { cn } from "@/lib/utils";

import type { Picked } from "./plan-buttons";
import { FittedSketch } from "./sketch-frame";
import type { Way } from "./way-out";

// Each question's answer, by the question.
export type Answers = Record<string, string>;
type Detail = NonNullable<Way["details"]>[number];

const answerTo = (one: Detail, said: Answers) =>
  one.answers.find((answer) => answer.label === said[one.ask]) ??
  one.answers[0];

export function wayPicked(way: Way, said: Answers): Picked {
  const answers = (way.details ?? []).map((one) => ({
    ask: one.ask,
    answer: answerTo(one, said)?.label ?? "",
  }));
  return { way: way.name, ...(answers.length > 0 ? { answers } : {}) };
}

function Question({
  one,
  said,
  onAnswer,
}: Readonly<{
  one: Detail;
  said: Answers;
  onAnswer: (answer: string) => void;
}>) {
  const taken = answerTo(one, said);
  return (
    <div role="group" aria-label={one.ask}>
      <p className="m-0 mb-1.5 text-[14px] font-semibold break-words">
        {one.ask}
      </p>
      <div className="flex flex-wrap gap-2">
        {one.answers.map((answer, at) => (
          <button
            key={answer.label}
            type="button"
            aria-pressed={answer === taken}
            title={answer.hint}
            onClick={() => {
              onAnswer(answer.label);
            }}
            className={cn(
              "flex cursor-pointer items-center gap-2 rounded-[11px] border px-3 py-2 text-left text-[13.5px] font-medium",
              answer === taken
                ? "border-[#b9e4da] bg-[#e3f5ee]"
                : "border-border bg-panel hover:border-[#d9962a]",
            )}
          >
            {answer === taken && (
              <Check aria-hidden className="size-4 text-[#0f9d84]" />
            )}
            {answer.label}
            {at === 0 && <SuggestedBadge />}
          </button>
        ))}
      </div>
    </div>
  );
}

export function WayDetails({
  ways,
  way,
  said,
  onWay,
  onAnswer,
}: Readonly<{
  ways: Way[];
  way: Way;
  said: Answers;
  onWay: (name: string) => void;
  onAnswer: (ask: string, answer: string) => void;
}>) {
  const [last, setLast] = useState<string | null>(null);
  const details = way.details ?? [];
  const touched = details.find((one) => one.ask === last);
  const picture =
    (touched && answerTo(touched, said)?.picture) ??
    details
      .map((one) => answerTo(one, said)?.picture)
      .find((one) => one !== undefined) ??
    way.picture;
  return (
    <>
      <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
        {ways.map((one) => (
          <button
            key={one.name}
            type="button"
            aria-pressed={one === way}
            onClick={() => {
              onWay(one.name);
              setLast(null);
            }}
            className={cn(
              "cursor-pointer rounded-[13px] border bg-panel px-3.5 py-2.5 text-left text-[14px] leading-snug font-semibold break-words",
              one === way
                ? "border-[#0f9d84] ring-1 ring-[#0f9d84]"
                : "border-[#ead9b6] opacity-60 hover:border-[#d9962a] hover:opacity-100",
            )}
          >
            {one.name}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap items-start gap-4">
        {picture && (
          <FittedSketch
            html={picture}
            alt={way.name}
            className="w-full max-w-[300px] flex-none rounded-[12px] border border-[#ead9b6]"
          />
        )}
        <div className="grid min-w-0 flex-1 basis-60 gap-3">
          {details.length === 0 &&
            way.lines.map((line) => (
              <p key={line} className="m-0 text-[14px] leading-relaxed">
                {line}
              </p>
            ))}
          {details.map((one) => (
            <Question
              key={one.ask}
              one={one}
              said={said}
              onAnswer={(answer) => {
                setLast(one.ask);
                onAnswer(one.ask, answer);
              }}
            />
          ))}
        </div>
      </div>
    </>
  );
}
