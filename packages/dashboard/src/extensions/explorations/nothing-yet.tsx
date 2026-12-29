// Planning that never explored anything: what a person gets, with Doodle
// beside a small example board. The box above is what begins, so there is no
// dark button, only the quiet way in from a signal.

import { Radar } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { EmptyPage } from "@/components/empty-page";
import { Button } from "@/components/ui/button";

import { BoardPicture } from "./board-picture";

export function NothingYet() {
  const t = useTranslation().t;
  return (
    <EmptyPage
      picture={<BoardPicture />}
      title={t("explore.empty.title")}
      text={t("explore.empty.text")}
      quiet={
        <Button asChild variant="ghost" className="text-muted-foreground">
          <Link to="/signals">
            <Radar aria-hidden />
            {t("explore.exploreSignal")}
          </Link>
        </Button>
      }
    />
  );
}
