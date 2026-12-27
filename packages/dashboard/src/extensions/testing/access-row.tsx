// One row of what Mimic needs: how it stands, what it is, and what to do.

import { Circle, CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

export type Sign = "todo" | "running" | "done" | "yours";

export function Row({
  sign,
  icon,
  name,
  says,
  children,
}: Readonly<{
  sign: Sign;
  icon: ReactNode;
  name: string;
  says?: string;
  children?: ReactNode;
}>) {
  const t = useTranslation().t;
  return (
    <li className="grid gap-2" data-state={sign}>
      <span className="flex items-start gap-2.5">
        <span className="mt-0.5 flex-none">
          {sign === "todo" && (
            <Circle
              aria-label={t("testing.access.sign.todo")}
              className="size-4 text-border"
            />
          )}
          {sign === "running" && (
            <LoaderCircle
              aria-label={t("testing.access.sign.running")}
              className="size-4 animate-spin"
            />
          )}
          {sign === "done" && (
            <CircleCheck
              aria-label={t("testing.access.sign.done")}
              className="size-4 text-success"
            />
          )}
          {sign === "yours" && (
            <CircleAlert
              aria-label={t("testing.access.sign.yours")}
              className="size-4 text-warning"
            />
          )}
        </span>
        <span className="flex min-w-0 flex-wrap items-center gap-x-2 [&_svg]:size-4 [&_svg]:text-muted-foreground">
          {icon}
          <span className="font-medium break-words">{name}</span>
          {says && <span className="text-muted-foreground">{says}</span>}
        </span>
      </span>
      {children && (
        <div className="grid justify-items-start gap-2.5 pl-[26px] text-muted-foreground">
          {children}
        </div>
      )}
    </li>
  );
}
