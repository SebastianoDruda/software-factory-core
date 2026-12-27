// Small pieces Kobble's pages share: a white card, a signal's source as a
// round icon, its type as a tinted pill, a persona's face (or an empty
// tile) and a chevron. A page's head is layout/page-head.tsx.

import {
  Activity,
  Bug,
  ChevronRight,
  FlaskConical,
  Inbox,
  User,
  MessageSquareHeart,
  Mic,
  SquarePlus,
  StickyNote,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import type { Face, SignalRow } from "@/api/client";
import { PersonaFace } from "@/components/kobold-face";
import { cn } from "@/lib/utils";

// A white card: radius 20px, a hairline ring.
export const CARD = "overflow-hidden rounded-xl bg-card shadow-card";
// A row in a card, with a line above all but the first.
export const ROW =
  "flex w-full items-center gap-3.5 border-t border-border-soft px-5 py-3.5 text-left first:border-t-0";

// The grey round tile of a source with no colour of its own (the Backlog)
// and of someone no persona stands for: the same tile, each with its glyph.
const GREY_TILE = "bg-[#8a91a3]/15 text-[#5f6678]";

const SOURCES: Record<SignalRow["source"], { icon: typeof Bug; tone: string }> =
  {
    app: { icon: SquarePlus, tone: "bg-source-app/10 text-source-app" },
    usage: { icon: Activity, tone: "bg-source-usage/10 text-source-usage" },
    errors: { icon: Bug, tone: "bg-source-errors/10 text-source-errors" },
    test: { icon: FlaskConical, tone: "bg-source-test/10 text-source-test" },
    backlog: { icon: Inbox, tone: GREY_TILE },
    feedback: {
      icon: MessageSquareHeart,
      tone: "bg-[#8b8ff0]/12 text-[#6366d8]",
    },
    note: { icon: StickyNote, tone: "bg-[#e8b23a]/15 text-[#9a6b00]" },
    interview: { icon: Mic, tone: "bg-[#2fa37a]/12 text-[#1f7d5c]" },
  };

export function SourceIcon({
  source,
  size = 34,
}: Readonly<{ source: SignalRow["source"]; size?: number }>) {
  const t = useTranslation().t;
  const { icon: Icon, tone } = SOURCES[source];
  return (
    <span
      title={t(`words.sources.${source}`)}
      style={{ width: size, height: size }}
      className={cn("grid flex-none place-items-center rounded-full", tone)}
    >
      <Icon aria-hidden strokeWidth={2} style={{ width: size / 2 }} />
    </span>
  );
}

const TYPES: Record<SignalRow["type"], string> = {
  bug: "bg-type-bug/10 text-type-bug",
  request: "bg-type-request/10 text-type-request",
  feedback: "bg-type-feedback/10 text-type-feedback",
  // From a mission: an idea in the colour of a request, an open question
  // in the colour of feedback.
  idea: "bg-type-request/10 text-type-request",
  question: "bg-type-feedback/10 text-type-feedback",
};

export function TypeChip({ type }: Readonly<{ type: SignalRow["type"] }>) {
  const t = useTranslation().t;
  return (
    <span
      className={cn(
        "inline-flex h-[22px] flex-none items-center rounded-full px-2.5 text-[11.5px] font-medium whitespace-nowrap",
        TYPES[type],
      )}
    >
      {t(`words.types.${type}`)}
    </span>
  );
}

// A persona's face, or an empty tile for someone no persona stands for.
export function FaceOf({
  face,
  size,
}: Readonly<{ face: Face | null; size: number }>) {
  return face ? (
    <PersonaFace face={face} size={size} />
  ) : (
    <span
      aria-hidden
      style={{ width: size, height: size }}
      className={cn(
        "grid flex-none place-items-center rounded-full",
        GREY_TILE,
      )}
    >
      <User aria-hidden strokeWidth={2} style={{ width: size / 2 }} />
    </span>
  );
}

export function Chevron() {
  return (
    <ChevronRight aria-hidden className="ml-1.5 size-4 flex-none text-faint" />
  );
}
