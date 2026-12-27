// What the team can do with a point of the Expert's (expert-said.tsx): Do it
// (the Expert does what its second sentence says; only when the point has
// something to do, else it is a remark), Leave it (with why, optional: it may
// become a house rule) and Why?, which opens what it rests on. Anything else
// about it is asked in the talk.

import { Input } from "@/components/ui/input";
import { Check, Minus } from "lucide-react";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { messageOf, post } from "@/api/client";
import { Button } from "@/components/ui/button";

import type { Point } from "./expert-face";

export function Acts({
  id,
  point,
  why,
  onWhy,
}: Readonly<{
  id: string;
  point: Point;
  // Whether the why is open.
  why: boolean;
  onWhy: () => void;
}>) {
  const t = useTranslation().t;
  const [keeping, setKeeping] = useState(false);
  const { act, problem } = useAct(id, point);
  const open = point.state === "open";
  return (
    <div className="grid gap-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        {open && point.change && (
          <Button
            size="sm"
            onClick={() => {
              act("do");
            }}
          >
            <Check aria-hidden />
            {t("expert.doIt")}
          </Button>
        )}
        {open && (
          <Button
            size="sm"
            variant="ring"
            aria-expanded={keeping}
            onClick={() => {
              setKeeping((now) => !now);
            }}
          >
            <Minus aria-hidden />
            {t("expert.leave")}
          </Button>
        )}
        <Button
          size="sm"
          variant="ghost"
          className="ml-auto text-muted-foreground"
          aria-expanded={why}
          onClick={onWhy}
        >
          {why ? t("expert.less") : t("expert.whyAsk")}
        </Button>
      </div>
      {open && keeping && (
        <Keep
          onKeep={(reason) => {
            act("keep", reason ? { reason } : {});
          }}
        />
      )}
      {problem && <p className="text-[12px] text-destructive">{problem}</p>}
    </div>
  );
}

// Leave it, with why when they like.
function Keep({ onKeep }: Readonly<{ onKeep: (reason: string) => void }>) {
  const t = useTranslation().t;
  const [reason, setReason] = useState("");
  return (
    <form
      className="flex gap-1.5"
      onSubmit={(event) => {
        event.preventDefault();
        onKeep(reason.trim());
      }}
    >
      <Input
        aria-label={t("expert.whyKeep")}
        placeholder={t("expert.whyKeep")}
        value={reason}
        onChange={(event) => {
          setReason(event.target.value);
        }}
        className="min-w-0 flex-1"
      />
      <Button type="submit">{t("expert.leave")}</Button>
    </form>
  );
}

// Sends what was pressed, once: a double press would only be refused.
function useAct(id: string, point: Point) {
  const [problem, setProblem] = useState<string | null>(null);
  const sent = useRef(false);
  const act = (what: "do" | "keep", more: object = {}) => {
    if (sent.current) return;
    sent.current = true;
    void post(`/api/kobble/explorations/expert/${what}`, {
      id,
      point: point.id,
      ...more,
    }).then(
      () => {
        setProblem(null);
      },
      (error: unknown) => {
        sent.current = false;
        setProblem(messageOf(error));
      },
    );
  };
  return { act, problem };
}
