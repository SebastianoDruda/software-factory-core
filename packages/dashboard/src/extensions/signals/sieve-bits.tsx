// What Sieve's view on the Signals page shares: Sieve's face in its round
// tile and the faces on buttons.

import { useTranslation } from "react-i18next";

import type { SignalRow } from "@/api/client";
import { KoboldHead } from "@/components/kobold-face";
import { KOBOLDS, type KoboldId, memberOf } from "@/lib/kobolds";

const sieve = KOBOLDS.find((kobold) => kobold.id === "sorter");

// A kobold's face, small: who a button is about.
export function KoboldFaceOf({
  who,
  size,
  asleep,
}: Readonly<{ who: KoboldId; size: number; asleep?: boolean }>) {
  const kobold = memberOf(who);
  return (
    <KoboldHead
      size={size}
      hat={kobold.hat}
      color={kobold.color}
      asleep={asleep}
    />
  );
}

// Sieve in a round tile, 32px: only in the stack of new signals.
export function SieveFace() {
  return (
    <span className="grid size-8 flex-none place-items-center overflow-hidden rounded-full bg-surface">
      <KoboldHead
        size={30}
        hat={sieve?.hat}
        color={sieve?.color}
        className="mt-0.5"
      />
    </span>
  );
}

// "Backlog #12", a link that opens the issue.
export function BacklogFrom({
  signal,
}: Readonly<{
  signal: SignalRow & { issue: NonNullable<SignalRow["issue"]> };
}>) {
  const t = useTranslation().t;
  return (
    <a
      href={signal.issue.url}
      target="_blank"
      rel="noreferrer"
      aria-label={t("signals.sieve.openIssue", { number: signal.issue.number })}
      className="text-inherit no-underline hover:underline"
    >
      {t("signals.sieve.fromBacklog", { number: signal.issue.number })}
    </a>
  );
}
