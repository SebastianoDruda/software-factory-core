// A card held as Kobble's, in the Stuck popup: what Kobble did, and the post;
// or, when nothing was sent, the words to send.

import { useTranslation } from "react-i18next";

import type { heldForKobble } from "@/lib/stuck-view";

export function StuckKobbles({
  held,
}: Readonly<{ held: NonNullable<ReturnType<typeof heldForKobble>> }>) {
  const t = useTranslation().t;
  const { kobble, sent } = held;
  return (
    <div className="grid gap-2 text-[13px] break-words text-muted-foreground">
      {sent ? (
        <>
          <p>{held.failed}</p>
          <p>
            {t("builder.stuck.heldSent")}{" "}
            <a
              href={sent}
              target="_blank"
              rel="noreferrer"
              className="text-blue hover:underline"
            >
              {t("builder.stuck.post")}
            </a>
          </p>
        </>
      ) : (
        <>
          <p>{t("builder.stuck.heldUnsent")}</p>
          <div className="grid gap-1 rounded-xl border border-border px-3 py-2">
            <p className="font-medium text-foreground">{kobble?.title}</p>
            <p>{kobble?.what}</p>
            <p>{kobble?.expected}</p>
          </div>
        </>
      )}
    </div>
  );
}
