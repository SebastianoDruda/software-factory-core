// The things on the board, drawn in their frame (frame.tsx): the idea (the
// team's own words: its title and a line, with its personas), what we heard (its signals with their
// persona's face), a note (a sticky), a choice (the question and its options: click
// one to pick it; choice-node.tsx), a concept explained in a few lines and
// a picture a person put there. A diagram is drawn in diagram-node.tsx.

import { titleShown } from "@/lib/exploration-title";
import { Handle, type NodeProps, Position } from "@xyflow/react";
import { Quote } from "lucide-react";
import { useTranslation } from "react-i18next";

import { PersonaFace } from "@/components/kobold-face";
import { Markdown } from "@/components/markdown";
import { cn } from "@/lib/utils";

import { ExpertLabel } from "./expert-label";
import { Frame } from "./frame";
import { HeardReport } from "./heard-report";
import type { ThingNode } from "./nodes";
import { drawingSource } from "../row-picture";
import { Sticky } from "./sticky";

export function IdeaNode({ data }: NodeProps<ThingNode>) {
  const t = useTranslation().t;
  const { exploration, personas, drawing } = data.page;
  return (
    <Frame data={data}>
      {drawing && (
        <img
          src={drawingSource(drawing)}
          // The drawing says nothing the title under it does not.
          alt=""
          className="aspect-[12/7] w-full rounded-[10px] bg-background object-contain p-2"
        />
      )}
      <div className="pt-0.5 text-[17px] leading-snug font-semibold text-balance">
        {titleShown(exploration.title, t)}
      </div>
      <div className="text-[13.5px] leading-[1.45] text-muted-foreground">
        <Markdown text={exploration.idea || t("explore.board.ideaHere")} />
      </div>
      {personas.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {personas.map((one) => (
            <span
              key={one.id}
              className="inline-flex h-6 items-center gap-1.5 rounded-full bg-card pr-2.5 pl-1 text-xs font-medium shadow-[inset_0_0_0_1px_var(--line-soft)]"
            >
              <PersonaFace face={one.face} size={18} />
              {one.name}
            </span>
          ))}
        </div>
      )}
    </Frame>
  );
}

// Each report as something somebody said: who, then their words, on a quiet
// ground of its own.
export function HeardNode({ data }: NodeProps<ThingNode>) {
  return (
    <Frame data={data}>
      {data.page.heard.map((signal) => (
        <div
          key={signal.id}
          className="flex gap-2.5 rounded-[10px] bg-background p-3 text-[14px] leading-[1.45]"
        >
          {signal.personaFace ? (
            <PersonaFace face={signal.personaFace} size={26} />
          ) : (
            <Quote aria-hidden className="mt-0.5 size-4 shrink-0 text-blue" />
          )}
          <div className="grid min-w-0 flex-1 gap-0.5">
            {signal.personaName && (
              <span className="text-xs font-medium text-muted-foreground">
                {signal.personaName}
              </span>
            )}
            <HeardReport text={signal.text} />
          </div>
        </div>
      ))}
    </Frame>
  );
}

// Doodle's note: a yellow sticky with a few words.
export function NoteNode({ data }: NodeProps<ThingNode>) {
  const t = useTranslation().t;
  const { thing, pointed, attached, placed } = data;
  if (thing.kind !== "note") return null;
  return (
    <Sticky
      tone="doodle"
      label={t("explore.kinds.note")}
      className={cn(
        pointed && "ring-4 ring-blue/40",
        attached && "ring-2 ring-blue ring-offset-2",
        !placed && "opacity-0",
      )}
    >
      <Handle type="target" position={Position.Left} className="opacity-0" />
      <Markdown text={thing.text} inline />
      <ExpertLabel data={data} />
      <Handle type="source" position={Position.Right} className="opacity-0" />
    </Sticky>
  );
}

// A concept the team may not know, explained the first time it comes up:
// what it does, and what it means here.
export function ConceptNode({ data }: NodeProps<ThingNode>) {
  const t = useTranslation().t;
  const { thing } = data;
  if (thing.kind !== "concept") return null;
  return (
    <Frame data={data} title={thing.title}>
      <div className="text-[13px] leading-[1.45]">
        <Markdown text={thing.what} inline />
      </div>
      <div className="border-t border-border-soft pt-1.5 text-[12.5px] leading-[1.45]">
        <span className="font-medium">{t("explore.board.conceptHere")} </span>
        <Markdown text={thing.here} inline />
      </div>
    </Frame>
  );
}

export function PictureNode({ data }: NodeProps<ThingNode>) {
  const { thing, page } = data;
  if (thing.kind !== "picture") return null;
  const address = `/api/kobble/explorations/picture?id=${encodeURIComponent(page.exploration.id)}&name=${encodeURIComponent(thing.image)}`;
  return (
    <Frame data={data} title={thing.title}>
      <img
        src={address}
        alt={thing.title}
        className="nodrag max-h-[360px] w-full rounded-lg object-contain shadow-[0_0_0_1px_var(--line-soft)]"
      />
    </Frame>
  );
}
