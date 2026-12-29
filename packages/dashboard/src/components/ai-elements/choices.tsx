// Answers to tap in a chat, each a button of its own with a little space
// between (decisions 0044, 0110): its number (or an icon when it helps), the
// answer, a plain line under it, and a frame with "Suggested" in words on the
// one recommended. One answer is sent with a tap; with `several`, ticked ones
// are sent together. With `own`, the last row is a field for their own idea
// (choices-own.tsx): an answer like the others. With `keys`, 1 to 4 pick an
// answer while the person is not writing, and every number shows. The same
// parts serve every chat: Doodle's questions, Sprocket's replies.

import { SuggestedBadge, suggestedFrame } from "@/components/suggested";
import { Loader2 } from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";

import { OwnIdeaRow } from "./choices-own";
import { ANSWER, RowStart, Tick } from "./choices-row";
import { SeveralFoot } from "./choices-several";
import { type ChoiceRow, choiceRows } from "./choices-sending";

export type Choice = {
  label: string;
  line?: string;
  icon?: ReactNode;
  recommended?: boolean;
};

export function Choices({
  choices,
  several = false,
  keys = false,
  lit = null,
  sent = null,
  sentOwn = false,
  disabled: stopped = false,
  onAnswer,
  own = false,
  className,
}: Readonly<{
  choices: Choice[];
  several?: boolean;
  keys?: boolean;
  // In a voice call: the answers heard so far, lit while the person
  // speaks; the numbers then always show, to be said.
  lit?: number[] | null;
  // What was tapped and is on its way: those answers load, the others
  // wait, until the question folds (choices-sending.ts).
  sent?: string[] | null;
  // Their own words are on their way.
  sentOwn?: boolean;
  disabled?: boolean;
  // What was picked, and their own words when they wrote some.
  onAnswer: (picked: string[], words?: string) => void;
  // Whether the last row is a field for their own idea.
  own?: boolean;
  className?: string;
}>) {
  const { ticked, pick } = useTicks(several, onAnswer);
  const [text, setText] = useState("");
  const field = useRef<HTMLTextAreaElement>(null);
  const words = text.trim();
  const disabled = stopped || sent !== null;
  const rows = choiceRows(
    choices.map((choice) => choice.label),
    sent,
  );
  // Ticked answers go with their own words; where one is picked, the words
  // are the answer.
  const send = () => {
    onAnswer(ticked, words);
  };
  useNumberKeys(keys && !disabled, choices, pick, () => {
    field.current?.focus();
  });
  // With several, the others step back once something is ticked or written.
  const settles = several && (ticked.length > 0 || words !== "");
  return (
    <div role="group" className={cn("grid max-w-[440px] gap-[7px]", className)}>
      {choices.map((choice, at) => (
        <ChoiceRow
          key={choice.label}
          choice={choice}
          number={numberAt(keys, lit, at)}
          lit={heardAt(lit, at)}
          ticked={tickOf(several, ticked, choice.label)}
          settled={settles && !ticked.includes(choice.label)}
          disabled={disabled}
          state={stateAt(rows, at)}
          onPick={() => {
            pick(choice.label);
          }}
        />
      ))}
      <LastRows
        own={own}
        field={field}
        text={text}
        onText={setText}
        number={numberAt(keys, lit, choices.length)}
        several={several}
        ticked={ticked}
        disabled={disabled}
        sending={sentOwn}
        onSend={send}
      />
    </div>
  );
}

// Under the answers: the field for their own idea, and, where several may be
// picked, what is ticked with Send.
function LastRows({
  own,
  ticked,
  onSend,
  ...row
}: Readonly<
  Omit<ComponentProps<typeof OwnIdeaRow>, "onSend"> & {
    own: boolean;
    ticked: string[];
    onSend: () => void;
  }
>) {
  const written = row.text.trim() !== "";
  return (
    <>
      {own && (
        <OwnIdeaRow
          {...row}
          onSend={() => {
            if (!row.disabled && (written || ticked.length > 0)) onSend();
          }}
        />
      )}
      {row.several && (
        <SeveralFoot
          ticked={ticked}
          own={written}
          disabled={row.disabled}
          onSend={onSend}
        />
      )}
    </>
  );
}

// A tap picks the answer, or ticks it where several may be picked.
function useTicks(several: boolean, onAnswer: (picked: string[]) => void) {
  const [ticked, setTicked] = useState<string[]>([]);
  const pick = (label: string) => {
    if (!several) {
      onAnswer([label]);
      return;
    }
    setTicked((was) =>
      was.includes(label)
        ? was.filter((one) => one !== label)
        : [...was, label],
    );
  };
  return { ticked, pick };
}

// Whether this answer is ticked (null: one is picked with a tap).
const tickOf = (several: boolean, ticked: string[], label: string) =>
  several ? ticked.includes(label) : null;

// The number this answer shows: with keys, or in a call, to be said.
const numberAt = (keys: boolean, lit: number[] | null, at: number) =>
  keys || lit !== null ? at + 1 : null;

const stateAt = (rows: ChoiceRow[], at: number): ChoiceRow =>
  rows[at] ?? "idle";

// Whether the answer at this place is the one heard (null: no call).
const heardAt = (lit: number[] | null, at: number) => lit?.includes(at) ?? null;

function ChoiceRow({
  choice,
  number,
  lit,
  ticked,
  settled,
  disabled,
  state,
  onPick,
}: Readonly<{
  choice: Choice;
  number: number | null;
  // In a call: whether this answer is the one heard (null: no call).
  lit: boolean | null;
  ticked: boolean | null;
  // Others are ticked, this one is not.
  settled: boolean;
  disabled: boolean;
  state: ChoiceRow;
  onPick: () => unknown;
}>) {
  const marked = state === "sending" || ticked === true || lit === true;
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={ticked ?? undefined}
      aria-busy={state === "sending" || undefined}
      onClick={onPick}
      className={cn(
        ANSWER,
        "group/row border-[#d5d9e4] bg-card transition-colors hover:border-blue hover:bg-[#f7f9ff] disabled:opacity-60",
        suggestedFrame(!!choice.recommended, settled || state === "held"),
        marked && "border-blue bg-[#f7f9ff]",
        state === "sending" && "disabled:opacity-100",
      )}
    >
      {ticked !== null && <Tick on={ticked} />}
      <RowStart number={number} icon={choice.icon} lit={lit} />
      <span className="grid min-w-0 flex-1">
        <span className="text-[13.5px] leading-[1.35] font-semibold break-words text-foreground">
          {choice.label}
          {choice.recommended && <SuggestedBadge className="ml-1.5" />}
        </span>
        {choice.line && (
          <span className="text-[12.5px] leading-[1.4] break-words text-muted-foreground">
            {choice.line}
          </span>
        )}
      </span>
      {state === "sending" && (
        <Loader2
          aria-hidden
          className="size-4 flex-none animate-spin text-blue"
        />
      )}
    </button>
  );
}

// 1 to 4 pick a row, unless the person is writing somewhere; the number of
// their own idea's row puts the cursor in it.
function useNumberKeys(
  on: boolean,
  choices: Choice[],
  pick: (label: string) => void,
  write: () => void,
): void {
  useEffect(() => {
    if (!on) return;
    const pressed = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isWriting(event.target)) return;
      const at = Number(event.key) - 1;
      const choice = choices[at];
      if (choice) pick(choice.label);
      else if (at === choices.length) write();
      else return;
      event.preventDefault();
    };
    globalThis.addEventListener("keydown", pressed);
    return () => {
      globalThis.removeEventListener("keydown", pressed);
    };
  }, [on, choices, pick, write]);
}

function isWriting(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
  );
}
