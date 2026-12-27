// "Add interviews or notes", at the top beside the Sieve button: opens the
// popup that puts something in for Sieve to read.

import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Button } from "@/components/ui/button";

export function AddButton({ onClick }: Readonly<{ onClick: () => void }>) {
  const t = useTranslation().t;
  return (
    <Button variant="ring" onClick={onClick}>
      <Plus aria-hidden />
      {t("signals.add.button")}
    </Button>
  );
}
