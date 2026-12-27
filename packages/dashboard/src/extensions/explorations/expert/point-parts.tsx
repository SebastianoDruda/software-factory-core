// Parts of an older Expert's point, read under its Why? (expert-said.tsx):
// the principle it rests on, what happens as numbered steps, and where to read
// it up. New points say all of it in their own words.

import { ExternalLink } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { Point } from "./expert-face";

export function OldBasis({ point }: Readonly<{ point: Point }>) {
  const t = useTranslation().t;
  const { rule } = point;
  return (
    <>
      {rule && (
        <p>
          <span className="font-semibold">{rule.name}</span> {rule.says}
        </p>
      )}
      <Steps point={point} />
      {rule?.link && (
        <a
          href={rule.link}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-0.5 justify-self-start underline-offset-2 hover:underline"
        >
          {t("expert.source")}
          <ExternalLink aria-hidden className="size-3" />
        </a>
      )}
    </>
  );
}

// What happens, as a small story: numbered steps from the person's side.
// A point older still shows where it was seen instead.
function Steps({ point }: Readonly<{ point: Point }>) {
  const t = useTranslation().t;
  const steps = point.steps ?? (point.seen ? [point.seen] : []);
  if (steps.length === 0) return null;
  return (
    <div className="grid gap-1">
      <span className="text-[10.5px] font-semibold tracking-wide text-muted-foreground uppercase">
        {t("expert.stepsLabel")}
      </span>
      <ol className="grid list-decimal gap-1 pl-5">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </div>
  );
}
