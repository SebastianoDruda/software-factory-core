// Asking the Expert from a button: under Doodle's question, on a card of the
// board and at a part of the plan. A press adds no message in the person's
// name.

import { useTranslation } from "react-i18next";

import { post } from "@/api/client";
import { cn } from "@/lib/utils";

import { ExpertHead } from "./expert-head";

export type Asked = Readonly<{
  words: string;
  // Under Doodle's question: it only says what it thinks.
  ask?: string;
  // On a card of the board, or at a part of the plan: its title.
  thing?: string;
  title?: string;
}>;

export const askExpert = (id: string, asked: Asked) =>
  post("/api/kobble/explorations/expert/ask", { id, ...asked });

// The Expert's face and "Ask the Expert", always there. `calm`, beside each
// paragraph of the plan: only the face, and on a computer only when the
// mouse is over what holds it (a `group/thing`), so the plan stays readable.
export function AskExpertButton({
  calm = false,
  className,
  onClick,
}: Readonly<{ calm?: boolean; className?: string; onClick: () => void }>) {
  const t = useTranslation().t;
  const words = t("expert.askExpert");
  return (
    <button
      type="button"
      aria-label={calm ? words : undefined}
      title={calm ? words : undefined}
      onClick={onClick}
      className={cn(
        "nodrag flex h-7 flex-none items-center justify-center gap-1 rounded-lg text-[12px] font-medium whitespace-nowrap text-[#6d4ad8] hover:bg-[#f1ecfd]",
        calm
          ? "w-7 focus-visible:opacity-100 lg:opacity-0 lg:group-hover/thing:opacity-100"
          : "px-1.5",
        className,
      )}
    >
      <ExpertHead />
      {!calm && words}
    </button>
  );
}
