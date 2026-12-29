// Ask Sprocket, in the Stuck popup.

import { useTranslation } from "react-i18next";

import { KoboldHead } from "@/components/kobold-face";
import { Button } from "@/components/ui/button";
import { askSupport } from "@/lib/ask-support";
import { heldForKobble, type Stuck } from "@/lib/stuck-view";

// Sprocket's conversation about the card, with what is typed as the question;
// the popup shuts, so the answer can be read.
export function StuckAsk({
  one,
  said,
  onAsked,
}: Readonly<{ one: Stuck; said: string; onAsked: () => void }>) {
  const t = useTranslation().t;
  const held = heldForKobble(one);
  return (
    <Button
      variant="ghost"
      onClick={() => {
        askSupport(
          held && !held.sent && !said
            ? t("builder.stuck.askSend", { n: one.number, ...held.kobble })
            : t("builder.stuck.askAbout", {
                n: one.number,
                title: one.title,
                question: said,
                context: said ? "asked" : undefined,
              }),
        );
        onAsked();
      }}
    >
      <KoboldHead size={16} />
      {t("builder.stuck.ask")}
    </Button>
  );
}
