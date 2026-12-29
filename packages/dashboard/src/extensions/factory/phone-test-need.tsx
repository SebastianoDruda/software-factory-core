// The phone simulator on the Testing page: today's Needs setup entry, as one
// row of what Mimic needs. Set it up opens the same popup; Not on this
// computer puts it away.

import {
  CircleAlert,
  CircleCheck,
  KeyRound,
  Smartphone,
  EyeOff,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { messageOf, post } from "@/api/client";
import { queryClient } from "@/api/query";
import type { PhoneView } from "@/api/schemas/phone";
import { Button } from "@/components/ui/button";
import type { NeedProps } from "@/lib/page-module";

import { PhoneDialog, usePhone, warns } from "./phone-setup";

const PATH = "/api/kobble/factory/phone";

export function PhoneTestNeed({ children }: NeedProps) {
  const phone = usePhone();
  const ready = phone?.platforms.some((one) => one.state === "ready") ?? false;
  if (!phone?.phoneApp || (phone.dismissed && !ready)) return children(null);
  return children({
    missing: warns(phone),
    row: <PhoneRow phone={phone} ready={ready} />,
  });
}

function PhoneRow({
  phone,
  ready,
}: Readonly<{ phone: PhoneView; ready: boolean }>) {
  const t = useTranslation().t;
  const [open, setOpen] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const broken = phone.platforms.find((one) => one.state === "broken");
  const dismiss = () => {
    return post<PhoneView>(`${PATH}/dismiss`, {}).then(
      (view) => {
        queryClient.setQueryData([PATH], view);
      },
      (error: unknown) => {
        setProblem(messageOf(error));
      },
    );
  };
  const why = broken
    ? t(`phone.why.${broken.why ?? "other"}`)
    : t("phone.warning");
  return (
    <li className="grid gap-2" data-state={ready ? "done" : "yours"}>
      <span className="flex items-start gap-2.5">
        <span className="mt-0.5 flex-none">
          {ready ? (
            <CircleCheck aria-hidden className="size-4 text-success" />
          ) : (
            <CircleAlert aria-hidden className="size-4 text-warning" />
          )}
        </span>
        <span className="flex min-w-0 flex-wrap items-center gap-x-2">
          <Smartphone aria-hidden className="size-4 text-muted-foreground" />
          <span className="font-medium">{t("phone.name")}</span>
          <span className="text-muted-foreground">
            {ready ? t("phone.ready") : why}
          </span>
        </span>
      </span>
      {!ready && (
        <div className="flex flex-wrap gap-2 pl-[26px]">
          <Button
            size="sm"
            variant="ring"
            onClick={() => {
              setOpen(true);
            }}
          >
            <KeyRound aria-hidden />
            {t("factory.setup.start")}
          </Button>
          <Button size="sm" variant="ghost" onClick={dismiss}>
            <EyeOff aria-hidden />
            {t("phone.notHere")}
          </Button>
        </div>
      )}
      {problem && (
        <p className="pl-[26px] text-xs text-destructive">{problem}</p>
      )}
      {open && (
        <PhoneDialog
          onClose={() => {
            setOpen(false);
          }}
        />
      )}
    </li>
  );
}
