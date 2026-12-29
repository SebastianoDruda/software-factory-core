// The questions Doodle asks where the plan would be, one after the other, each
// with answers to tap and room for own words. Answers given stay on top; a tap
// goes back to it.

import { Check } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { SortGroup } from "@/api/schemas/signals";
import { Button } from "@/components/ui/button";

import { OwnWords } from "./own-words";
import { sendPost } from "./send-post";
import { KoboldFaceOf } from "./sieve-bits";

// The answers to tap, two by two, each with a small hint.
function Choices({
  choices,
  onPick,
}: Readonly<{
  choices: NonNullable<NonNullable<SortGroup["plan"]>["question"]>["answers"];
  onPick: (said: string) => void;
}>) {
  return (
    <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
      {choices.map((one) => (
        <button
          key={one.label}
          type="button"
          onClick={() => {
            onPick(one.label);
          }}
          className="cursor-pointer rounded-[13px] border border-[#ead9b6] bg-panel px-3.5 py-2.5 text-left hover:border-[#d9962a] hover:bg-[#ffefcf]"
        >
          <span className="block text-[14.5px] font-semibold break-words">
            {one.label}
          </span>
          {one.hint && (
            <span className="block text-[13px] break-words text-muted-foreground">
              {one.hint}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

export function PlanQuestions({
  group,
  onSaid,
  onExplore,
}: Readonly<{
  group: SortGroup;
  onSaid: (said: string) => void;
  onExplore: () => void;
}>) {
  const t = useTranslation().t;
  const question = group.plan?.question;
  const answers = group.plan?.answers ?? [];
  const answer = (said: string) =>
    sendPost("plan/answer", { group: group.id, answer: said }, onSaid);
  return (
    <section
      aria-label={t("signals.plan.questions")}
      className="rounded-[16px] border border-[#f1dcb4] bg-[#fff8ec] p-4"
    >
      <div className="flex items-center gap-2.5">
        <KoboldFaceOf who="explorer" size={34} />
        <p
          aria-live="polite"
          className="m-0 min-w-0 flex-1 text-[15.5px] font-semibold break-words"
        >
          {question?.ask ?? t("signals.plan.enough")}
        </p>
        {question && (
          <span className="text-[13px] whitespace-nowrap text-[#8b7347]">
            {t("signals.plan.question", { number: answers.length + 1 })}
          </span>
        )}
      </div>
      {answers.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {answers.map((one, at) => (
            <Button
              key={one.question.ask}
              size="sm"
              variant="grey"
              title={t("signals.plan.change", { question: one.question.ask })}
              onClick={() =>
                sendPost("plan/back", { group: group.id, at }, onSaid)
              }
            >
              <Check aria-hidden />
              {one.answer}
            </Button>
          ))}
        </div>
      )}
      {question ? (
        <>
          <Choices
            choices={question.answers}
            onPick={(said) => void answer(said)}
          />
          <OwnWords label={t("signals.plan.yourAnswer")} onSend={answer} />
        </>
      ) : (
        <p className="m-0 mt-2 text-[14.5px]">{t("signals.plan.planning")}</p>
      )}
      <div className="mt-3 border-t border-[#f1dcb4] pt-2.5">
        <Button size="sm" variant="ghost" onClick={onExplore}>
          <KoboldFaceOf who="explorer" size={18} />
          {t("signals.sieve.exploreWith")}
        </Button>
      </div>
    </section>
  );
}
