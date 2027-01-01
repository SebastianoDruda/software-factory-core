// Settings › Language: the language Kobble speaks on this computer, as
// tiles in each language's own words, and the browser's.

import { Check } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { RequestProblem } from "@/api/client";
import {
  chosenLocale,
  CHOICES,
  type LanguageChoice,
  OWN_NAME,
} from "@/i18n/locale";
import { useLanguage } from "@/i18n/use-t";
import { cn } from "@/lib/utils";

import { ProblemBox } from "@/components/layout/problem-box";
import { Topic } from "@/components/settings-card";
import { Button } from "@/components/ui/button";

export function LanguageCard() {
  const t = useTranslation().t;
  const { choice, unread, choose } = useLanguage();
  const [problem, setProblem] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  // Anything but the factory's own answer is the browser's technical
  // message for a request that never got there.
  const reasonOf = (error: unknown) =>
    error instanceof RequestProblem ? error.message : t("shell.noAnswer");
  const save = async (next: LanguageChoice) => {
    setProblem(null);
    setSaving(true);
    try {
      await choose(next);
    } catch (error) {
      setProblem(reasonOf(error));
    } finally {
      setSaving(false);
    }
  };
  const browser = OWN_NAME[chosenLocale("browser", navigator.languages)];
  return (
    <Topic
      title={t("settings.sections.language")}
      about={t("settings.language.about")}
    >
      {unread && (
        <ProblemBox
          warning
          title={t("settings.language.unread")}
          text={t("settings.language.unreadText", { reason: reasonOf(unread) })}
        />
      )}
      <div className="flex flex-wrap gap-2">
        {CHOICES.map((one) => {
          const picked = one === choice;
          return (
            <Button
              key={one}
              variant="ring"
              aria-pressed={picked}
              disabled={saving}
              className={cn(
                picked
                  ? "border-foreground"
                  : "font-normal text-foreground-2 hover:bg-hover",
              )}
              onClick={() => save(one)}
            >
              {picked && <Check aria-hidden className="size-3.5" />}
              {one === "browser"
                ? t("settings.language.browser", { name: browser })
                : OWN_NAME[one]}
            </Button>
          );
        })}
      </div>
      {problem && (
        <ProblemBox title={t("settings.form.notSaved")} text={problem} />
      )}
    </Topic>
  );
}
