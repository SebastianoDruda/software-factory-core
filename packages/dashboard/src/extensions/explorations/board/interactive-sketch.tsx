// An interactive sketch on the board (decision 0110): its own script runs in
// a frame kept apart from everything (core/interactive-sketch.ts), and only
// messages come back. Nothing is sent while it is tried; Send under it gives
// the answer, and the sketch keeps what was sent. One whose script fails or
// never ends is stopped: its last picture stays, and the answer is given in
// words. Each is marked, out of sight, as starting, running or stopped, for
// whoever looks at the page from outside (the built page's check, Doodle).

import { type RefObject, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { HTML_FRAME_WIDTH } from "../../../../../core/src/kobble/drawing-document.ts";
import {
  interactiveDocument,
  SKETCH_SANDBOX,
} from "../../../../../core/src/kobble/interactive-sketch.ts";
import { HtmlDrawing } from "./drawing-html";
import { pressEscape } from "./press-escape";
import { sketchBroke } from "./sketch-broke";
import { type SketchMessage, sketchMessage } from "./sketch-messages";
import type { SketchAnswer } from "./sketch-answer";
import { SketchSend } from "./sketch-send";
import { sketchSuspects } from "./sketch-suspects";
import { watchSketch } from "./sketch-watch";

export type SentAnswer = SketchAnswer & { html?: string };

type Props = Readonly<{
  sketch: string;
  html: string;
  tokens?: Record<string, string>;
  sent: SentAnswer | null;
  starts: string | undefined;
  // A question waits for this sketch's answer.
  open: boolean;
  onNeed: (need: number) => void;
  say: ((words: string) => void) | null;
  send: (answer: SentAnswer) => void;
  // A card: what is tapped is said at once, with no Send under it.
  atOnce?: boolean;
  styles?: string;
  // Stopped by its frame (a script error, or gone silent).
  onStopped?: () => unknown;
}>;

type Heard = {
  [Type in SketchMessage["type"]]: (
    message: Extract<SketchMessage, { type: Type }>,
  ) => void;
};

// Hears the sketch's own frame: its sandbox gives it no origin ("null"), and
// only its window is listened to. Any message shows it is alive.
function useSketch(
  frame: { current: HTMLIFrameElement | null },
  on: Heard,
): void {
  const latest = useRef(on);
  useEffect(() => {
    latest.current = on;
  });
  useEffect(() => {
    const hear = (event: MessageEvent) => {
      if (event.origin !== "null") return;
      const message = sketchMessage(event, frame.current?.contentWindow);
      if (!message) return;
      latest.current.beat({ kobble: 1, type: "beat" });
      const act = latest.current[message.type] as (one: SketchMessage) => void;
      if (message.type !== "beat") act(message);
    };
    globalThis.addEventListener("message", hear);
    return () => {
      globalThis.removeEventListener("message", hear);
    };
  }, [frame]);
}

// The frame's document: built once.
function useDocument({
  html,
  tokens,
  says,
  state,
  styles,
}: Readonly<{
  html: string;
  tokens: Record<string, string> | undefined;
  says: boolean;
  state: string | null;
  styles: string | undefined;
}>) {
  const t = useTranslation().t;
  const build = () =>
    interactiveDocument(html, tokens ?? {}, {
      ...(styles ? { styles } : {}),
      state,
      says,
      width: HTML_FRAME_WIDTH,
      notes: {
        new: t("sketch.notes.new", { label: "{label}" }),
        here: t("sketch.notes.here", { label: "{label}" }),
        open: t("sketch.notes.open", { label: "{label}" }),
      },
    });
  const [built] = useState(() => ({ doc: build() }));
  return built;
}

// Stopped, with its last picture, and said once it happens: also as an
// error of Kobble's, when it is one (sketch-broke.ts).
function useStopped(
  picture: { current: string | undefined },
  { sketch, atOnce, onStopped }: Pick<Props, "sketch" | "atOnce" | "onStopped">,
) {
  const [stopped, setStopped] = useState<{ picture?: string } | null>(null);
  const stop = (why: { error?: string; ours?: boolean } = {}) => {
    sketchBroke({ sketch, card: atOnce === true, ...why });
    setStopped({ picture: picture.current });
    onStopped?.();
  };
  return [stopped, stop] as const;
}

// Watches a sketch gone silent, and starts again with a new document. Since
// one that never ends silences the others too, which is at fault is found out
// (sketch-suspects.ts): meanwhile this one may be held, its frame taken away.
function useWatch(
  stopped: object | null,
  document: object,
  refs: {
    frame: { current: HTMLIFrameElement | null };
    heard: { current: number };
    picture: { current: string | undefined };
  },
  stop: () => void,
): {
  held: { picture?: string } | null;
  running: boolean;
  setRunning: (on: true) => void;
} {
  const { frame, heard, picture } = refs;
  const [held, setHeld] = useState<{ picture?: string } | null>(null);
  const [running, setRunning] = useState(false);
  const latest = useRef(stop);
  useEffect(() => {
    latest.current = stop;
  });
  useEffect(() => {
    if (stopped) return;
    return sketchSuspects.join({
      hold: (now) => {
        heard.current = 0;
        setRunning(false);
        setHeld(now ? { picture: picture.current } : null);
      },
      started: () => heard.current > 0,
      alive: () => Date.now() - heard.current < 1200,
      focused: () =>
        frame.current !== null &&
        globalThis.document.activeElement === frame.current,
      stop: () => {
        setHeld(null);
        latest.current();
      },
    });
  }, [stopped, frame, heard, picture]);
  useEffect(() => {
    if (stopped || held) return;
    return watchSketch(heard, () => {
      sketchSuspects.silent();
    });
  }, [stopped, held, document, heard]);
  return { held, running, setRunning };
}

export function InteractiveSketch(props: Props) {
  // A sketch drawn again starts again.
  return <Sketch key={props.html} {...props} />;
}

function Sketch({
  sketch,
  html,
  tokens,
  sent,
  starts,
  open,
  onNeed,
  say,
  send,
  atOnce,
  styles,
  onStopped,
}: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const heard = useRef(0);
  const picture = useRef(sent?.html);
  const [answer, setAnswer] = useState<SketchAnswer | null>(null);
  const [height, setHeight] = useState(200);
  const [stopped, stop] = useStopped(picture, { sketch, atOnce, onStopped });
  const built = useDocument({
    html,
    tokens,
    says: say !== null,
    state: answer?.state ?? sent?.state ?? null,
    styles,
  });

  const watch = useWatch(stopped, built, { frame, heard, picture }, stop);

  useSketch(frame, {
    beat: () => {
      heard.current = Date.now();
      watch.setRunning(true);
    },
    failed: stop,
    escape: () => {
      pressEscape(frame.current);
    },
    size: (size) => {
      setHeight(Math.ceil(size.height));
      onNeed(size.need);
    },
    picture: (message) => {
      picture.current = message.html;
    },
    say: (message) => say?.(message.words),
    answer: ({ words, state }) => {
      setAnswer({ words, state });
      if (atOnce) send(withPicture({ words, state }, picture.current));
    },
  });
  const still = stopped ?? watch.held;
  if (still)
    return (
      <Still
        {...{ sketch, tokens, styles, onNeed }}
        html={still.picture ?? html}
        stopped={stopped !== null}
      />
    );
  return (
    <>
      <Frame {...{ frame, height }} doc={built.doc} running={watch.running} />
      {!atOnce && (
        <SketchSend
          answer={answer}
          sent={sent}
          starts={starts}
          open={open}
          send={(now) => {
            send(withPicture(now, picture.current));
          }}
        />
      )}
    </>
  );
}

const withPicture = (answer: SketchAnswer, html?: string): SentAnswer => ({
  ...answer,
  ...(html ? { html } : {}),
});

function Frame({
  frame,
  doc,
  height,
  running,
}: Readonly<{
  frame: RefObject<HTMLIFrameElement | null>;
  doc: string;
  height: number;
  running: boolean;
}>) {
  const t = useTranslation().t;
  return (
    <>
      <Mark state={running ? "running" : "starting"} />
      <iframe
        ref={frame}
        title={t("sketch.frame")}
        sandbox={SKETCH_SANDBOX}
        srcDoc={doc}
        className="nodrag nowheel block w-full rounded-[10px] border-0"
        style={{ height }}
      />
    </>
  );
}

function Mark({ state }: Readonly<{ state: string }>) {
  return <span hidden data-sketch={state} />;
}

// Its last picture, still: stopped, with a way to answer in words, or held
// for a moment while the one at fault is found.
function Still({
  stopped,
  ...drawing
}: Pick<Props, "sketch" | "html" | "tokens" | "styles" | "onNeed"> & {
  stopped: boolean;
}) {
  const t = useTranslation().t;
  return (
    <>
      <Mark state={stopped ? "stopped" : "starting"} />
      <HtmlDrawing {...drawing} />
      {stopped && (
        <p role="alert" className="text-[12.5px] text-muted-foreground">
          {t("sketch.send.stopped")}
        </p>
      )}
    </>
  );
}
