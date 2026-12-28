// What an interview's row says: what happens now and how far it is, or why it
// could not be read, in the page's language.

import type { TFunction } from "i18next";

import type { InterviewView } from "@/api/client";

type Doing = NonNullable<InterviewView["doing"]>;

const GB = 1e9;

// How far it is, when both sides are known.
export function farOf(
  doing: Doing | null,
): { step: Doing["step"]; done: number; of: number } | null {
  if (!doing?.of || doing.done === null) return null;
  return { step: doing.step, done: doing.done, of: doing.of };
}

// What it is doing now, in words.
export function nowWords(
  one: InterviewView,
  t: TFunction,
  language: string,
): string {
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

export function whyWords(one: InterviewView, t: TFunction): string {
  if (!one.why) return one.problem ?? "";
  if (one.why === "no-ffmpeg" || one.why === "no-whisper")
    return t(`signals.interview.why.${one.why}.${one.system}`);
  return t(`signals.interview.why.${one.why}`);
}
