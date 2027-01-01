// What the examples of the design guide may use (docs/design/): the
// real parts of Kobble, its icons, and a few helpers that give a real part
// made-up content. `docs-examples.ts` builds the examples against this file,
// and the check fails when one of them no longer fits it.

import { Tabs as RadixTabs } from "radix-ui";
import type { ComponentProps, ReactNode } from "react";

import type { FactoryCard } from "@/api/schemas/factory";
import { KoboldHead } from "@/components/kobold-face";
import { Card as BoardTile } from "@/extensions/factory/board-card";
import type { Chip, ChipKind } from "@/extensions/factory/card-chip";
import type { Tint } from "@/extensions/factory/sign-look";
import { StatusSign as RealStatusSign } from "@/extensions/factory/status-sign";
import { HeardPicture } from "@/extensions/signals/heard-picture";
import { TEAM } from "@/lib/kobolds";
import { cn } from "@/lib/utils";

export {
  ArrowRight,
  Bug,
  Check,
  ChevronDown,
  Copy,
  CircleHelp,
  Download,
  FlaskConical,
  Globe,
  Laptop,
  LoaderCircle,
  Mail,
  MessageCircle,
  Package,
  Pencil,
  Plug,
  Plus,
  Radar,
  Send,
  Trash2,
  X,
} from "lucide-react";
export { ChoiceCard } from "@/components/choice-card";
export { EmptyPage } from "@/components/empty-page";
export { Field } from "@/components/field";
export { KoboldHead } from "@/components/kobold-face";
export { PageHead } from "@/components/layout/page-head";
export { ProblemBox } from "@/components/layout/problem-box";
export { Choices } from "@/components/ai-elements/choices";
export {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
export { Bubble, BubbleContent } from "@/components/ui/bubble";
export { Button } from "@/components/ui/button";
export { Input } from "@/components/ui/input";
export {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
export { Slider } from "@/components/ui/slider";
export { Textarea } from "@/components/ui/textarea";
export {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
export { Topic } from "@/components/settings-card";
export { Switch } from "@/components/ui/switch";
export { TabList } from "@/extensions/factory/panel-tabs";
export { TypeIcon } from "@/extensions/signals/thing-type";
export { ComingIn, HowAPressWorks, OpenDialog, ShowToast } from "./docs-live";

export const Tabs = RadixTabs.Root;

// The empty Signals page's picture, with made-up people.
export function HeardExample() {
  return (
    <HeardPicture
      faces={[
        { hat: "cap", color: "blue" },
        { hat: "toque", color: "amber" },
        { hat: "beret", color: "teal" },
      ]}
    />
  );
}
export const TabPanel = RadixTabs.Content;

// A card of the Factory board with made-up content.
export function BoardCard({
  title,
  type = "bug",
  number = 12,
}: Readonly<{
  title: string;
  type?: FactoryCard["type"];
  number?: number;
}>) {
  const card: FactoryCard = {
    number,
    title,
    type,
    url: "#",
    waitsFor: [],
    from: null,
    fix: false,
    marks: [],
    pullRequest: null,
    pullRequestState: null,
    conflict: false,
    proven: null,
    verdict: null,
    merging: null,
    resolving: false,
    hint: false,
    answered: null,
    unfinished: false,
    planned: false,
    estimate: null,
    startedOn: null,
    waitsForKobble: false,
    builtBy: null,
    sign: null,
  };
  return (
    <div className="grid w-full max-w-[250px]">
      <BoardTile card={card} at={0} now={null} />
    </div>
  );
}

// The chip of a board card, from its words.
export function StatusSign({
  kind,
  tint,
  words,
  more = null,
}: Readonly<{
  kind: ChipKind;
  tint: Tint;
  words: string;
  more?: string | null;
}>) {
  const chip: Chip = {
    kind,
    tint,
    label: words,
    parts: { main: words, rest: more },
    title: words,
  };
  return <RealStatusSign chip={chip} />;
}

// The kobolds, each with its hat and name.
export function Team() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      {TEAM.map((member) => (
        <span
          key={member.id}
          className="grid justify-items-center gap-1 text-[11px] text-muted-foreground"
        >
          <KoboldHead size={34} hat={member.hat} color={member.color} />
          {member.name}
        </span>
      ))}
    </div>
  );
}

// One colour of the page, by its variable.
export function Swatch({
  colour,
  name,
  means,
}: Readonly<{ colour: string; name: string; means: string }>) {
  return (
    <span className="grid w-[120px] content-start gap-1 self-start">
      <span
        className="h-11 rounded-lg"
        style={{ background: `var(${colour})` }}
      />
      <span className="text-[13px] font-medium">{name}</span>
      <span className="text-xs text-muted-foreground">{means}</span>
      <code className="text-[11px] text-muted-foreground">{colour}</code>
    </span>
  );
}

// A text's strength, by its variable.
export function Strength({
  colour,
  children,
}: Readonly<{ colour: string; children: ReactNode }>) {
  return (
    <p className="flex w-full max-w-[260px] items-center justify-between gap-3 text-[13px]">
      <span className="font-medium" style={{ color: `var(${colour})` }}>
        {children}
      </span>
      <code className="text-[11px] text-muted-foreground">{colour}</code>
    </p>
  );
}

// A text size, shown as it looks.
export function Size({
  px,
  children,
  className,
}: Readonly<{ px: number; children: ReactNode; className?: string }>) {
  return (
    <p className="flex w-full max-w-[260px] items-baseline justify-between gap-3">
      <span className={className} style={{ fontSize: px }}>
        {children}
      </span>
      <span className="text-xs text-muted-foreground">{px}</span>
    </p>
  );
}

// A drawn line of text, for a small picture of a page or panel.
export function Line({ className }: ComponentProps<"span">) {
  return (
    <span className={cn("block h-1.5 rounded-full bg-surface-2", className)} />
  );
}
