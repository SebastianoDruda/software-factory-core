// Home's widgets in their places, and arranging them: drag one onto another,
// move it one place up or down, make it half or full width, take it off, or
// add one. Two halves next to each other share a row; a half alone fills it.

import { Plus } from "lucide-react";
import {
  type CSSProperties,
  type DragEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";

import type { AddOnView } from "@/api/client";
import { useFlip } from "@/hooks/use-flip";
import {
  add,
  hide,
  type Layout,
  moveOnto,
  nudge,
  setHalf,
  shownOf,
} from "@/lib/home-layout";
import { blockName } from "@/lib/screens";
import { cn } from "@/lib/utils";

import { AddWidget } from "./add-widget";
import { Bar } from "./arrange-bar";

// The open explorations get a little more room than what is beside them.
const GROW: Record<string, number> = { exploring: 1.45 };

// A widget just added is scrolled into view.
function useScrolledTo(id: string | null) {
  useEffect(() => {
    if (!id) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => {
      document.querySelector(`[data-block="${id}"]`)?.scrollIntoView({
        behavior: calm ? "auto" : "smooth",
        block: "center",
      });
    });
  }, [id]);
}

// Dragging a widget onto another puts it in that one's place.
function useDragging(on: boolean, onDrop: (id: string, onto: string) => void) {
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const end = () => {
    setDragging(null);
    setOver(null);
  };
  return (id: string) => ({
    dragged: dragging === id,
    target: over === id && dragging !== id,
    props: {
      draggable: on,
      onDragStart: (e: DragEvent) => {
        e.dataTransfer.effectAllowed = "move";
        setDragging(id);
      },
      onDragEnd: end,
      onDragOver: (e: DragEvent) => {
        if (!on || !dragging) return;
        e.preventDefault();
        setOver(id);
      },
      onDrop: (e: DragEvent) => {
        e.preventDefault();
        if (dragging) onDrop(dragging, id);
        end();
      },
    },
  });
}

type Props = Readonly<{
  // What each widget shows, by its block's id.
  blocks: Record<string, ReactNode>;
  layout: Layout;
  onChange: (layout: Layout) => void;
  addOns: AddOnView[];
  // The blocks of installed extensions that the page can draw.
  offered: Set<string>;
  editing: boolean;
  adding: boolean;
  onAdding: (open: boolean) => void;
}>;

export function Arranged(props: Props) {
  const { blocks, layout, addOns, offered, editing } = props;
  const t = useTranslation().t;
  const names = t("market.blocks", { returnObjects: true });
  const shown = shownOf(layout, offered);
  const [fresh, setFresh] = useState<string | null>(null);
  // Widgets slide to their new place only when the person moved something.
  const [act, setAct] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  useFlip(root, true, act);
  useScrolledTo(fresh);
  const change = (next: Layout) => {
    setAct((n) => n + 1);
    props.onChange(next);
  };
  const drag = useDragging(editing, (id, onto) => {
    change({ ...layout, order: moveOnto(layout.order, id, onto) });
  });
  return (
    <>
      <div ref={root} className="flex flex-wrap items-stretch gap-4">
        {shown.map((id, at) => {
          const half = layout.half.includes(id);
          return (
            <Placed
              key={id}
              id={id}
              editing={editing}
              half={half}
              lit={fresh === id}
              drag={drag(id)}
              bar={{
                name: blockName(names, addOns, id),
                first: at === 0,
                last: at === shown.length - 1,
                half,
                onNudge: (by) => {
                  change(nudge(layout, id, by, offered));
                },
                onHalf: (next) => {
                  change(setHalf(layout, id, next));
                },
                onOff: () => {
                  change(hide(layout, id));
                },
              }}
            >
              {blocks[id]}
            </Placed>
          );
        })}
        {editing && <AddSlot onAdding={props.onAdding} />}
      </div>
      <AddWidget
        off={layout.order.filter(
          (id) => offered.has(id) && !shown.includes(id),
        )}
        blocks={blocks}
        addOns={addOns}
        open={props.adding && editing}
        onOpenChange={props.onAdding}
        onPick={(id) => {
          change(add(layout, id, offered));
          setFresh(id);
          props.onAdding(false);
          setTimeout(() => {
            setFresh(null);
          }, 1500);
        }}
      />
    </>
  );
}

// One widget in its place; while arranging, in a dashed box headed by what
// can be done to it.
function Placed({
  id,
  editing,
  half,
  lit,
  drag,
  bar,
  children,
}: Readonly<{
  id: string;
  editing: boolean;
  half: boolean;
  // Just added: a ring that fades.
  lit: boolean;
  drag: ReturnType<ReturnType<typeof useDragging>>;
  bar: Parameters<typeof Bar>[0];
  children: ReactNode;
}>) {
  return (
    <div
      data-block={id}
      data-flip={id}
      data-width={half ? "half" : "full"}
      style={{ "--grow": GROW[id] ?? 1 } as CSSProperties}
      {...drag.props}
      className={cn(
        "flex min-w-0 basis-full flex-col",
        half && "lg:flex-[var(--grow)_1_40%]",
        editing &&
          "cursor-grab gap-2 rounded-xl border border-dashed border-border p-2",
        drag.target && "border-solid border-blue bg-blue/5",
        drag.dragged && "opacity-40",
        lit && "m-ring rounded-xl",
      )}
    >
      {editing && <Bar {...bar} />}
      <div
        inert={editing}
        className={cn(
          "grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)]",
          editing && "opacity-80",
        )}
      >
        {children}
      </div>
    </div>
  );
}

// The dashed place at the end while arranging: it opens the Add window.
function AddSlot({
  onAdding,
}: Readonly<{ onAdding: (open: boolean) => void }>) {
  const t = useTranslation().t;
  return (
    <button
      type="button"
      data-flip="slot"
      onClick={() => {
        onAdding(true);
      }}
      className="flex basis-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-border py-6 text-[13px] text-muted-foreground hover:bg-surface hover:text-foreground"
    >
      <Plus aria-hidden className="size-4" />
      {t("home.arrange.add")}
    </button>
  );
}
