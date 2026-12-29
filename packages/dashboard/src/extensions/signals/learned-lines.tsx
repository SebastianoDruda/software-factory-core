// What Doodle will remember from a plan dropped or a ticket dismissed, each
// line to take back; and, where a page says something else, which is right.

import { useTranslation } from "react-i18next";

import type { SortingView } from "@/api/schemas/signals";
import { Button } from "@/components/ui/button";

import { sendPost } from "./send-post";
import { KoboldFaceOf } from "./sieve-bits";

export function LearnedLines({
  learned,
  onSaid,
}: Readonly<{
  learned: SortingView["learned"];
  onSaid: (said: string) => void;
}>) {
  const t = useTranslation().t;
  if (learned.length === 0) return null;
  const answer = (id: string, how: "forget" | "new" | "old") =>
    sendPost("learned", { id, answer: how }, onSaid);
  return (
    <ul
      aria-label={t("signals.auto.remember")}
      className="m-0 mb-3 grid list-none gap-1.5 p-0"
    >
      {learned.map((one) => (
        <li
          key={one.id}
          className="flex flex-wrap items-center gap-2 rounded-[12px] bg-wash px-3.5 py-2 text-[13.5px]"
        >
          <KoboldFaceOf who="explorer" size={22} />
          <span className="min-w-0 flex-1 basis-52 break-words">
            {one.ask ?? (
              <>
                <b className="font-semibold">{t("signals.auto.remember")}</b>{" "}
                {one.line.replace(/^[-*]\s*/, "")}
              </>
            )}
          </span>
          {one.ask ? (
            <>
              <Button
                size="sm"
                variant="grey"
                onClick={() => answer(one.id, "new")}
              >
                {one.line.replace(/^[-*]\s*/, "")}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => answer(one.id, "old")}
              >
                {one.was?.replace(/^[-*]\s*/, "")}
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => answer(one.id, "forget")}
            >
              {t("signals.auto.forget")}
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
