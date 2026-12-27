// The Expert looking, in the chat, while it thinks: its box, what it looks at
// (the card or the board it was asked about from a button, when it was).

import { useTranslation } from "react-i18next";

import { Member } from "./expert-member";
import { useExpertAsk } from "./expert-looking";

export function ExpertThinking() {
  const t = useTranslation().t;
  const { asked } = useExpertAsk();
  let what = t("expert.thinking");
  if (asked?.thing === "board") what = t("expert.lookingBoard");
  else if (asked?.title) what = t("expert.lookingAt", { title: asked.title });
  return (
    <div role="status" className="motion-safe:animate-rise">
      <Member>
        <p className="flex items-center gap-1.5 text-[13px] text-[#6d4ad8]">
          {what}
          <span aria-hidden className="flex gap-0.5">
            {[0, 1, 2].map((dot) => (
              <span
                key={dot}
                className="size-1.5 rounded-full bg-[#6d4ad8]/60 motion-safe:animate-breathe"
                style={{ animationDelay: `${String(dot * 0.2)}s` }}
              />
            ))}
          </span>
        </p>
      </Member>
    </div>
  );
}
