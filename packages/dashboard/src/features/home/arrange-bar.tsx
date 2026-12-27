// What heads a widget while arranging: move it, make it half or full width,
// take it off.

import {
  ArrowDown,
  ArrowUp,
  GripVertical,
  RectangleHorizontal,
  Square,
  X,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";

// What heads a widget while arranging.
export function Bar({
  name,
  first,
  last,
  half,
  onNudge,
  onHalf,
  onOff,
}: Readonly<{
  name: string;
  first: boolean;
  last: boolean;
  half: boolean;
  onNudge: (by: -1 | 1) => void;
  onHalf: (half: boolean) => void;
  onOff: () => void;
}>) {
  const t = useTranslation().t;
  return (
    <div className="flex items-center gap-1 text-xs">
      <GripVertical
        aria-hidden
        className="mr-auto size-4 flex-none text-muted-foreground"
      />
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label={t("home.arrange.moveUp", { name })}
        disabled={first}
        onClick={() => {
          onNudge(-1);
        }}
      >
        <ArrowUp aria-hidden />
      </Button>
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label={t("home.arrange.moveDown", { name })}
        disabled={last}
        onClick={() => {
          onNudge(1);
        }}
      >
        <ArrowDown aria-hidden />
      </Button>
      <Width name={name} half={half} onHalf={onHalf} />
      <Button
        size="icon-sm"
        variant="ghost"
        aria-label={t("home.arrange.takeOff", { name })}
        onClick={onOff}
      >
        <X aria-hidden />
      </Button>
    </div>
  );
}

// Half or full width; on a phone everything is one below the other, so the
// choice is not shown.
function Width({
  name,
  half,
  onHalf,
}: Readonly<{ name: string; half: boolean; onHalf: (half: boolean) => void }>) {
  const t = useTranslation().t;
  const widths = [
    [true, t("home.arrange.half"), Square],
    [false, t("home.arrange.full"), RectangleHorizontal],
  ] as const;
  return (
    <span
      role="group"
      aria-label={t("home.arrange.width", { name })}
      className="flex rounded-lg bg-ground p-0.5 max-lg:hidden"
    >
      {widths.map(([value, word, Icon]) => (
        <button
          key={word}
          type="button"
          aria-pressed={half === value}
          onClick={() => {
            onHalf(value);
          }}
          className="flex h-6 items-center gap-1 rounded-md px-2 text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-card"
        >
          <Icon aria-hidden className="size-3" />
          {word}
        </button>
      ))}
    </span>
  );
}
