// The Expert in the exploration's chat, in its violet frame (expert-member.tsx).
// A point comes in closed: its name and a short title. Pressing it shows the
// thing on the board (rung, as when Doodle points) and opens two sentences
// (what happens, and what it would do), Do it, Leave it and Why?, which opens
// the Expert's own words with their links. Once Do it is pressed its steps
// tick off in the same box; once decided the box stays slim, with one line and
// a tick, and can still be opened. Its answer when asked (@Expert) is a short
// message quoting what it answers. Its question before the drawing
// (expert-question.tsx) is a plain message with no buttons.

import { Check, ChevronDown, Loader } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { ExplorationPage } from "@/api/client";
import { Markdown } from "@/components/markdown";
import { cn } from "@/lib/utils";

import { prototypeThing, useShowOnBoard } from "../show-on-board";
import { Member } from "./expert-member";
import { QuestionSaid } from "./expert-question";
import { holeOf } from "./hole";
import { Acts } from "./point-acts";
import { AskedLine } from "./point-notes";
import { OldBasis } from "./point-parts";
import { Preview } from "./point-preview";
import { ReplyButton } from "./reply-to-expert";
import { SendingSaid } from "./sending-said";
import { Work } from "./point-work";
import type { Point } from "./expert-face";
import { pointAnchor } from "./points";
import { Why } from "./why";

type Said = ExplorationPage["talk"]["messages"][number];

export function ExpertSaid({
  page,
  said,
}: Readonly<{ page: ExplorationPage; said: Said }>) {
  if (said.point)
    return <PointSaid page={page} said={said} point={said.point} />;
  if (said.sending) return <SendingSaid page={page} said={said} />;
  if (said.question) return <QuestionSaid said={said} />;
  return <Answer said={said} />;
}

function PointSaid({
  page,
  said,
  point,
}: Readonly<{ page: ExplorationPage; said: Said; point: Point }>) {
  const [open, setOpen] = useState(false);
  const show = useShowOnBoard();
  const thing =
    point.on ??
    (point.prototype ? prototypeThing(page, point.prototype) : null);
  const working = point.state === "doing";
  const decided = point.state !== "open" && !working;
  const title = useTitle(page, point);
  const line = useDecidedLine(point);
  // Once it is decided the box folds to its one line, by itself.
  const [was, setWas] = useState(point.state);
  if (was !== point.state) {
    setWas(point.state);
    if (decided) setOpen(false);
  }
  const toggle = () => {
    if (!open && thing) show(thing);
    setOpen((now) => !now);
  };
  return (
    <Member
      anchor={pointAnchor(point.id)}
      mark={<StateMark state={point.state} />}
    >
      <button
        type="button"
        aria-expanded={open || working}
        onClick={toggle}
        className="flex w-full items-center gap-2 text-left text-[13.5px] font-medium"
      >
        <span className="min-w-0 flex-1">{decided ? line : title}</span>
        <ChevronDown
          aria-hidden
          className={cn(
            "size-3.5 flex-none text-muted-foreground transition-transform",
            (open || working) && "rotate-180",
          )}
        />
      </button>
      {(open || working) && <PointBody page={page} said={said} point={point} />}
    </Member>
  );
}

// A tick once it is done, a spinner while it works.
function StateMark({ state }: Readonly<{ state: Point["state"] }>) {
  if (state === "doing")
    return (
      <Loader
        aria-hidden
        className="size-3.5 flex-none text-muted-foreground motion-safe:animate-spin"
      />
    );
  if (state !== "done" && state !== "fix") return null;
  return <Check aria-hidden className="size-3.5 flex-none text-[#0b7a6d]" />;
}

// The closed box's words: the point's title; a point older than titles says
// what it is about.
function useTitle(page: ExplorationPage, point: Point): string {
  const t = useTranslation().t;
  if (point.title) return point.title;
  if (point.asked) return t("expert.handAsked");
  if (point.prototype) return t("expert.hand");
  const on = page.board.things.find((one) => one.id === point.on);
  return on?.kind === "choice" ? t("expert.handChoice") : t("expert.handPlain");
}

// The one line of a decided point. Points before Do it said "fix": they read
// as done.
function useDecidedLine(point: Point): string {
  const t = useTranslation().t;
  if (point.state === "kept") return t("expert.leftLine");
  if (point.state === "undone") return t("expert.undoneLine");
  return point.after ?? point.change ?? point.todo;
}

// The point, opened: its two sentences, what it is doing or did, the answers,
// and why.
function PointBody({
  page,
  said,
  point,
}: Readonly<{ page: ExplorationPage; said: Said; point: Point }>) {
  const t = useTranslation().t;
  const [why, setWhy] = useState(false);
  const show = useShowOnBoard();
  const { hole, more } = holeOf(said.text);
  const touched = point.work?.find((one) => one.thing)?.thing;
  return (
    <div className="grid gap-3 pt-1 pb-1 text-[13.5px] leading-relaxed text-foreground">
      <p>
        {hole} {point.change ?? point.todo}
      </p>
      <Work point={point} />
      {point.state === "kept" && point.reason && (
        <p className="text-[12.5px] text-muted-foreground">
          {t("expert.reasonLabel")}: {point.reason}
        </p>
      )}
      {why && (
        <div className="grid gap-2 border-t border-[#6d4ad8]/15 pt-3 text-[13px]">
          <AskedLine asked={point.asked} />
          <Why text={[more, point.why].filter(Boolean).join(" ")} />
          {point.preview && <Preview preview={point.preview} />}
          <OldBasis point={point} />
          <div className="-ml-1">
            <ReplyButton />
          </div>
        </div>
      )}
      <Acts
        key={point.state}
        id={page.exploration.id}
        point={point}
        why={why}
        onWhy={() => {
          setWhy((now) => !now);
        }}
      />
      {point.state === "done" && touched && (
        <button
          type="button"
          className="justify-self-start text-[12.5px] font-semibold text-[#6d4ad8]"
          onClick={() => {
            show(touched);
          }}
        >
          {t("expert.show")}
        </button>
      )}
    </div>
  );
}

// Its answer when asked: a short message quoting what it answers.
function Answer({ said }: Readonly<{ said: Said }>) {
  const { reply } = said;
  return (
    <Member>
      {reply && (
        <p className="border-l-2 border-border pl-2 text-[12px] text-muted-foreground">
          {reply.quote}
        </p>
      )}
      <div className="text-foreground">
        <Markdown text={said.text} />
      </div>
      <ReplyButton />
    </Member>
  );
}
