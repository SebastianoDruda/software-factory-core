// Testing before anything: what a person gets, Start, and quietly the way
// past it. Opening it starts nothing.

import { Play, SkipForward } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { Face } from "@/api/client";
import { EmptyPage } from "@/components/empty-page";
import { ProblemBox } from "@/components/layout/problem-box";
import { Button } from "@/components/ui/button";

import { ScreenPicture } from "./screen-picture";
import type { Access } from "./use-access";

const STAND_INS: Face[] = [
  { hat: "captain", color: "blue" },
  { hat: "cap", color: "teal" },
  { hat: "beret", color: "amber" },
];

export function TestingEmpty({
  access,
  onSkip,
}: Readonly<{ access: Access; onSkip: () => void }>) {
  const t = useTranslation().t;
  return (
    <>
      {access.problem && (
        <ProblemBox title={t("testing.access.failed")} text={access.problem} />
      )}
      <EmptyPage
        picture={<ScreenPicture faces={STAND_INS} />}
        title={t("testing.empty.title")}
        text={t("testing.empty.text")}
        action={
          <Button busy={access.busy} onClick={access.check}>
            <Play aria-hidden />
            {t("testing.empty.start")}
          </Button>
        }
        quiet={
          <Button
            variant="ghost"
            className="text-muted-foreground"
            onClick={onSkip}
          >
            <SkipForward aria-hidden />
            {t("testing.empty.skip")}
          </Button>
        }
      />
    </>
  );
}
