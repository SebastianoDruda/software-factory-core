// Explorations on Home: the open ones (not handed off) as tiles with their
// picture, the rows it adds to Needs you (a hand-off that stopped part-way,
// a question whose tile is not shown), and the button that starts a new one.

import { Check, Image, MessageCircle, Plus } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router";

import { type ExplorationRow, messageOf, post } from "@/api/client";
import { inProject } from "@/api/project";
import { HomeBox, HomeEmpty } from "@/components/home/box";
import { NeedsRow } from "@/components/home/needs-row";
import { Markdown } from "@/components/markdown";
import { Button } from "@/components/ui/button";
import { type HomeInput, tilesOf, type WaitingItem } from "@/lib/home-view";
import { joinExploration } from "@/lib/join-exploration";
import type { WaitingRows } from "@/lib/page-module";
import { cn } from "@/lib/utils";

import { whereItIs } from "./kinds";
import { explorationPath } from "./paths";

// Starts an exploration and opens Doodle's window on it.
function useStart() {
  const [problem, setProblem] = useState<string | null>(null);
  const start = () => {
    setProblem(null);
    post<{ exploration: { id: string } }>(
      "/api/kobble/explorations/fresh",
      {},
    ).then(
      ({ exploration }) => {
        joinExploration(exploration.id);
      },
      (error: unknown) => {
        setProblem(messageOf(error));
      },
    );
  };
  return { start, problem };
}

export function NewIdea() {
  const t = useTranslation().t;
  const { start, problem } = useStart();
  return (
    <>
      {problem && (
        <span role="alert" className="text-xs text-destructive">
          {problem}
        </span>
      )}
      <Button variant="ring" onClick={start}>
        <Plus aria-hidden />
        {t("home.newIdea")}
      </Button>
    </>
  );
}

export function ExploringWidget({ input }: Readonly<{ input: HomeInput }>) {
  const t = useTranslation().t;
  return (
    <HomeBox who="explorer" title={t("market.blocks.exploring")} to="/planning">
      {input.unread?.exploring ? (
        <HomeEmpty words={t("home.unread")} />
      ) : (
        <Tiles tiles={tilesOf(input.exploring)} />
      )}
    </HomeBox>
  );
}

function Tiles({ tiles }: Readonly<{ tiles: ExplorationRow[] }>) {
  const t = useTranslation().t;
  const { start, problem } = useStart();
  if (tiles.length === 0)
    return (
      <HomeEmpty words={problem ?? t("home.exploring.none")}>
        <Button size="sm" variant="ring" onClick={start}>
          <Plus aria-hidden />
          {t("home.exploring.start")}
        </Button>
      </HomeEmpty>
    );
  return (
    <div
      className={cn(
        "grid flex-1 gap-4 border-t border-border-soft p-4",
        tiles.length > 1 && "sm:grid-cols-2",
      )}
    >
      {tiles.map((row) => (
        <Tile key={row.id} row={row} />
      ))}
    </div>
  );
}

function Tile({ row }: Readonly<{ row: ExplorationRow }>) {
  return (
    <Link
      to={explorationPath(row.id)}
      className="group flex min-w-0 flex-col gap-3"
    >
      <Picture row={row} />
      <span className="grid gap-1">
        <span className="truncate text-[15px] font-semibold" title={row.title}>
          {row.title}
        </span>
        <State row={row} />
      </span>
    </Link>
  );
}

// The prototype's last picture; a calm empty place without one, also when
// the file cannot be shown.
function Picture({ row }: Readonly<{ row: ExplorationRow }>) {
  const t = useTranslation().t;
  const [broken, setBroken] = useState<string | null>(null);
  const name = row.picture?.name;
  return (
    <span className="relative block max-h-72 min-h-44 flex-1 overflow-hidden rounded-lg border border-border bg-ground transition-[border-color] group-hover:border-foreground/30">
      {name && broken !== name ? (
        <img
          src={inProject(
            `/api/kobble/explorations/version-picture?id=${encodeURIComponent(row.id)}&name=${name}`,
          )}
          alt={t("explore.livePicture")}
          onError={() => {
            setBroken(name);
          }}
          className="absolute inset-0 size-full object-cover object-left-top"
        />
      ) : (
        <span className="absolute inset-0 grid place-items-center">
          <Image aria-hidden className="size-6 text-faint" />
        </span>
      )}
    </span>
  );
}

// What is going on with it, in one line: a question in amber, what Doodle
// does now (moving), else how far it is.
function State({ row }: Readonly<{ row: ExplorationRow }>) {
  const t = useTranslation().t;
  const line = "flex items-center gap-1.5 text-xs";
  if (row.busy)
    return (
      <span className={cn(line, "text-muted-foreground")}>
        <span
          aria-hidden
          className="size-1.5 flex-none rounded-full bg-blue motion-safe:animate-pulse"
        />
        <span className="truncate">
          <Markdown text={row.busy} inline />
        </span>
      </span>
    );
  if (row.line)
    return (
      <span className={cn(line, "font-medium text-[#9a6412]")}>
        <MessageCircle aria-hidden className="size-3.5 flex-none" />
        <span className="truncate">{t("home.exploring.question")}</span>
      </span>
    );
  if (row.planned && !row.handOff)
    return (
      <span className={cn(line, "text-muted-foreground")}>
        <Check aria-hidden className="size-3.5 flex-none" />
        <span className="truncate">{t("home.exploring.ready")}</span>
      </span>
    );
  return (
    <span className={cn(line, "text-muted-foreground")}>
      <span className="truncate">
        {row.handOff
          ? t("home.exploring.unfinished")
          : (whereItIs(row, t)?.text ?? t("home.exploring.open"))}
      </span>
    </span>
  );
}

type Props = Readonly<{ item: WaitingItem }>;

// Finish runs what Hand off again runs. When Doodle stops it to say
// something first, the exploration opens, where the next press sends.
function HandOffRow({ item }: Props) {
  const t = useTranslation().t;
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const id = item.exploration ?? "";
  const running = busy || item.about === t("home.needs.finishing");
  const finish = () => {
    setBusy(true);
    setProblem(null);
    post<{ failed?: boolean }>("/api/kobble/explorations/hand-off", { id })
      .then((said) => {
        if ("failed" in said) void navigate(explorationPath(id));
      })
      .catch((error: unknown) => {
        setProblem(messageOf(error));
      })
      .finally(() => {
        setBusy(false);
      });
  };
  return (
    <NeedsRow
      who="explorer"
      whole={problem !== null}
      title={item.title}
      about={running ? t("home.needs.finishing") : (problem ?? item.about)}
      action={t("home.needs.finish")}
      onPress={running ? undefined : finish}
    />
  );
}

function QuestionRow({ item }: Props) {
  const t = useTranslation().t;
  return (
    <NeedsRow
      who="explorer"
      title={item.title}
      about={item.about}
      action={t("home.needs.answer")}
      to={explorationPath(item.exploration ?? "")}
    />
  );
}

export const explorationWaits: WaitingRows = {
  handoff: HandOffRow,
  question: QuestionRow,
};
