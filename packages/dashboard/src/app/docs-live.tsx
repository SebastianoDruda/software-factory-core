// The small moving pieces of the design guide: what a page writes
// ```tsx live: ``` draws. Their words are written in the page.

import { ArrowRight, Play, Send } from "lucide-react";
import { Fragment, type ReactNode, useState } from "react";
import { toast } from "sonner";

import { Confirm } from "@/components/confirm";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const BOARD =
  "bg-[#f7f8fa] bg-[radial-gradient(#dde1ea_1px,transparent_1px)] bg-size-[10px_10px]";

const wait = (ms: number) =>
  new Promise<void>((done) => setTimeout(done, ms));

// A button numbered where its parts are, what each part is, and what a press
// does, step by step with the real button.
export function HowAPressWorks({
  press,
  marks,
  steps,
  done,
  open,
}: Readonly<{
  // The button's words.
  press: string;
  // Each part of a button, as "name|why".
  marks: string[];
  // Each step of a press, as "name|what happens".
  steps: string[];
  // What shows once it happened, and the link's words.
  done: string;
  open: string;
}>) {
  const [step, setStep] = useState(0);
  const go = async () => {
    setStep(1);
    await wait(1800);
    setStep(2);
    setTimeout(() => {
      setStep(0);
    }, 2600);
  };
  return (
    <div className="grid gap-3 2xl:grid-cols-[1fr_2fr]">
      <Anatomy press={press} marks={marks} />
      <ol className="grid items-stretch gap-2 overflow-hidden rounded-xl bg-card p-3 shadow-card sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
        {steps.map((line, at) => {
          const [what, more] = line.split("|");
          return (
            <Fragment key={line}>
              {at > 0 && (
                <li aria-hidden className="grid place-items-center text-arrow">
                  <ArrowRight className="size-4 max-sm:rotate-90" />
                </li>
              )}
              <li
                className={cn(
                  "grid grid-rows-[1fr_auto] rounded-lg border border-border-soft transition-colors duration-200",
                  step === at && "border-blue",
                )}
              >
                <span
                  className={cn(
                    "grid min-h-28 place-items-center rounded-t-lg px-2",
                    BOARD,
                  )}
                >
                  {at === 0 && (
                    <Button onClick={go} disabled={step === 1}>
                      <Send aria-hidden />
                      {press}
                    </Button>
                  )}
                  {at === 1 && (
                    <Button tabIndex={-1} busy>
                      {press}
                    </Button>
                  )}
                  {at === 2 && (
                    <Happened now={step === 2} done={done} open={open} />
                  )}
                </span>
                <span className="grid content-start gap-0.5 px-3 py-2.5 text-[13px]">
                  <b className="font-medium">{what}</b>
                  <span className="text-xs text-muted-foreground">{more}</span>
                </span>
              </li>
            </Fragment>
          );
        })}
      </ol>
    </div>
  );
}

function Happened({
  now,
  done,
  open,
}: Readonly<{ now: boolean; done: string; open: string }>) {
  return (
    <span
      className={cn(
        "flex items-center gap-2.5 rounded-lg border border-border bg-popover px-3 py-2 text-xs shadow-md transition-opacity duration-200",
        now ? "motion-safe:animate-rise" : "opacity-50",
      )}
    >
      {done}
      <b className="font-semibold text-blue">{open}</b>
    </span>
  );
}

const PLACES = ["left-[13px]", "left-[56px]", "left-full -translate-x-[4px]"];

function Anatomy({
  press,
  marks,
}: Readonly<{ press: string; marks: string[] }>) {
  return (
    <figure className="grid overflow-hidden rounded-xl bg-card shadow-card">
      <div className={cn("grid h-36 place-items-center", BOARD)}>
        <span className="relative scale-[1.6]" inert>
          <Button>
            <Send aria-hidden />
            {press}
          </Button>
          {PLACES.map((place, at) => (
            <span
              key={place}
              className={cn(
                "absolute -top-[9px] grid size-3.5 place-items-center rounded-full bg-docs text-[8px] font-semibold text-white",
                place,
              )}
            >
              {at + 1}
            </span>
          ))}
        </span>
      </div>
      <figcaption className="grid content-start gap-1.5 px-4 py-3 text-[13px]">
        {marks.map((mark, at) => {
          const [what, why] = mark.split("|");
          return (
            <span key={mark} className="flex gap-2">
              <span className="mt-0.5 grid size-4 flex-none place-items-center rounded-full bg-docs/12 text-[10px] font-semibold text-docs">
                {at + 1}
              </span>
              <span>
                <b className="font-medium">{what}</b>{" "}
                <span className="text-muted-foreground">{why}</span>
              </span>
            </span>
          );
        })}
      </figcaption>
    </figure>
  );
}

// The real dialog, opened by its button.
export function OpenDialog({
  children,
  title,
  text,
  yes,
}: Readonly<{
  children: ReactNode;
  title: string;
  text: string;
  yes: string;
}>) {
  const [asks, setAsks] = useState(false);
  return (
    <>
      <Button
        variant="ring"
        className="justify-self-start"
        onClick={() => {
          setAsks(true);
        }}
      >
        {children}
      </Button>
      <Confirm
        question={
          asks ? { title, lines: [text], yes, onYes: () => undefined } : null
        }
        onClose={() => {
          setAsks(false);
        }}
      />
    </>
  );
}

// The real toast, shown by its button.
export function ShowToast({
  children,
  title,
}: Readonly<{ children: ReactNode; title: string }>) {
  return (
    <Button
      variant="ring"
      className="justify-self-start"
      onClick={() => {
        toast(title);
      }}
    >
      {children}
    </Button>
  );
}

// Rows that come in one after another, again on the press.
export function ComingIn({
  rows,
  again,
}: Readonly<{ rows: string[]; again: string }>) {
  const [run, setRun] = useState(0);
  return (
    <div className="grid w-full max-w-[260px] content-start gap-2.5">
      <div key={run} className="grid gap-1.5">
        {rows.map((row, at) => (
          <p
            key={row}
            className="rounded-lg bg-card px-3 py-1.5 text-[13px] shadow-card motion-safe:animate-rise"
            style={{ animationDelay: `${String(at * 40)}ms` }}
          >
            {row}
          </p>
        ))}
      </div>
      <Button
        variant="ring"
        size="pill-sm"
        className="justify-self-start"
        onClick={() => {
          setRun(run + 1);
        }}
      >
        <Play aria-hidden />
        {again}
      </Button>
    </div>
  );
}
