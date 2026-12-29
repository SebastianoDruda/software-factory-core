// The two switches as tiles: what happens to new signals, and who does it.
// The second cannot be used while the first is off.

import { ArrowRight, Bug, Inbox, type LucideIcon } from "lucide-react";
import { useId } from "react";
import { useTranslation } from "react-i18next";

import type { SortingView } from "@/api/schemas/signals";
import { Switch } from "@/components/ui/switch";
import type { KoboldId } from "@/lib/kobolds";
import { cn } from "@/lib/utils";

import { sendPost } from "./send-post";
import { KoboldFaceOf } from "./sieve-bits";

function Tile({
  icon: Icon,
  tint,
  faces,
  name,
  about,
  on,
  disabled = false,
  onChange,
}: Readonly<{
  icon: LucideIcon;
  tint: string;
  faces: KoboldId[];
  name: string;
  about?: string;
  on: boolean;
  disabled?: boolean;
  onChange: (on: boolean) => void;
}>) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className={cn(
        "relative block cursor-pointer rounded-[16px] border-2 border-border bg-panel px-4 py-3 has-data-[state=checked]:border-blue has-data-[state=checked]:bg-wash",
        disabled && "cursor-not-allowed opacity-45",
      )}
    >
      <span className="flex h-9 items-center gap-2">
        <Icon aria-hidden className={cn("size-5 flex-none", tint)} />
        <ArrowRight aria-hidden className="size-4 flex-none text-faint" />
        <span
          aria-hidden
          className={cn("flex -space-x-2", !on && "opacity-45 grayscale")}
        >
          {faces.map((who) => (
            <KoboldFaceOf key={who} who={who} size={34} />
          ))}
        </span>
      </span>
      <span className="mt-1 block text-[14.5px] font-semibold">{name}</span>
      {about && (
        <span className="block text-[13px] text-muted-foreground">{about}</span>
      )}
      <Switch
        id={id}
        className="absolute top-4 right-4"
        checked={on}
        disabled={disabled}
        onCheckedChange={onChange}
      />
    </label>
  );
}

export function Switches({
  auto,
  onSaid,
}: Readonly<{
  auto: SortingView["auto"];
  onSaid: (said: string) => void;
}>) {
  const t = useTranslation().t;
  const set = (next: { sortAndPlan: boolean; fixBugs: boolean }) => {
    void sendPost("switches", next, onSaid);
  };
  return (
    <div className="mb-3 grid gap-3.5 sm:grid-cols-2">
      <Tile
        icon={Inbox}
        tint="text-[#c62a5c]"
        faces={["sorter", "explorer"]}
        name={t("signals.auto.sortAndPlan")}
        on={auto.sortAndPlan}
        onChange={(sortAndPlan) => {
          set({ sortAndPlan, fixBugs: sortAndPlan && auto.fixBugs });
        }}
      />
      <Tile
        icon={Bug}
        tint="text-[#d13b4a]"
        faces={["builder"]}
        name={t("signals.auto.fixBugs")}
        about={t("signals.auto.fixBugsAbout")}
        on={auto.fixBugs}
        disabled={!auto.sortAndPlan}
        onChange={(fixBugs) => {
          set({ sortAndPlan: auto.sortAndPlan, fixBugs });
        }}
      />
    </div>
  );
}
