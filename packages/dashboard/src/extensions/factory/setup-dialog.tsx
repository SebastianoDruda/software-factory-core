// The popup of one Needs setup entry: what it is for, the steps to get it,
// the page where it is made and the field it is put in. A key for the app is
// kept in the product's .env; a value only for trying (a test account, an
// empty project) outside the project, for a card's trial copy.

import { ArrowUpRight, Check, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import { messageOf, post, type ProductView } from "@/api/client";
import { Markdown } from "@/components/markdown";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export type Need = ProductView["setup"][number];
export type Open = { product: ProductView; need: Need };

export const idOf = (product: ProductView, need: Need): string =>
  `${product.id}/${need.for}/${need.key}`;

// What the entry is for, said on each.
export function ForLabel({ need }: Readonly<{ need: Pick<Need, "for"> }>) {
  const t = useTranslation().t;
  return (
    <span className="w-fit rounded-full border border-border bg-muted px-2 py-px text-[11px] font-medium text-muted-foreground">
      {need.for === "trying"
        ? t("factory.setup.forTrying")
        : t("factory.setup.forApp")}
    </span>
  );
}

export function SetupDialog({
  open,
  onClose,
  onSaved,
}: Readonly<{ open: Open; onClose: () => void; onSaved: () => void }>) {
  const t = useTranslation().t;
  const { product, need } = open;
  return (
    <Dialog
      open
      onOpenChange={(still) => {
        if (!still) onClose();
      }}
    >
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl">
        <div className="grid gap-1">
          <ForLabel need={need} />
          <DialogTitle className="text-base break-words">
            {need.name}
          </DialogTitle>
          <DialogDescription className="text-[13px]">
            <span className="font-medium">{product.name}</span>: {need.why}
          </DialogDescription>
        </div>
        {need.for === "trying" && <TryingRules need={need} />}
        <ol className="grid list-decimal gap-1.5 pl-5 text-[13px] leading-snug">
          {need.steps.map((step) => (
            <li key={step}>
              <Markdown text={step} inline />
            </li>
          ))}
        </ol>
        {need.link && (
          <Button asChild size="pill-sm" variant="outline" className="w-fit">
            <a href={need.link} target="_blank" rel="noreferrer">
              <ArrowUpRight aria-hidden className="size-3.5" />
              {t("factory.setup.openPage")}
            </a>
          </Button>
        )}
        <KeyForm open={open} onSaved={onSaved} />
      </DialogContent>
    </Dialog>
  );
}

// Only a test account; how its key looks; the one service a trial copy then
// reaches.
function TryingRules({ need }: Readonly<{ need: Need }>) {
  const t = useTranslation().t;
  return (
    <div className="grid gap-1 rounded-lg border border-warning/40 bg-warning/[0.07] px-3 py-2 text-xs leading-snug">
      <p className="font-medium">
        {need.secret ? t("factory.setup.testOnly") : t("factory.setup.tryOnly")}
      </p>
      {need.testKey && (
        <Markdown
          text={t("factory.setup.testKey", { start: need.testKey })}
          inline
        />
      )}
      {need.reaches.length > 0 && (
        <p className="break-words">
          {t("factory.setup.reaches", { hosts: need.reaches.join(", ") })}
        </p>
      )}
    </div>
  );
}

// The field, hidden as it is typed when it is a secret, and Save.
function KeyForm({
  open,
  onSaved,
}: Readonly<{ open: Open; onSaved: () => void }>) {
  const t = useTranslation().t;
  const { product, need } = open;
  const [value, setValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const save = () => {
    setSaving(true);
    setProblem(null);
    post("/api/product-keys", {
      product: product.id,
      key: need.key,
      for: need.for,
      value,
    }).then(onSaved, (error: unknown) => {
      setSaving(false);
      setProblem(messageOf(error));
    });
  };
  return (
    <form
      className="grid gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <label className="grid gap-1 text-xs font-medium break-words">
        {need.secret
          ? t("factory.setup.paste", { key: need.key })
          : t("factory.setup.fill", { key: need.key })}
        <Input
          type={need.secret ? "password" : "text"}
          autoComplete="off"
          spellCheck={false}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
          }}
        />
      </label>
      <PrivateNote need={need} />
      {problem && (
        <p role="alert" className="text-xs text-destructive">
          {problem}
        </p>
      )}
      <Button
        type="submit"
        size="pill-sm"
        className="justify-self-end"
        busy={saving}
        disabled={value.trim() === ""}
      >
        <Check aria-hidden className="size-3.5" />
        {saving ? t("factory.setup.saving") : t("factory.setup.save")}
      </Button>
    </form>
  );
}

// Where the value is kept and who gets it.
function PrivateNote({ need }: Readonly<{ need: Need }>) {
  const t = useTranslation().t;
  const note = () => {
    if (need.for === "trying")
      return need.set
        ? t("factory.setup.replacesTrying")
        : t("factory.setup.privateTrying");
    return need.set ? t("factory.setup.replaces") : t("factory.setup.private");
  };
  return (
    <p className="flex items-start gap-1.5 text-xs leading-snug text-muted-foreground">
      <LockKeyhole aria-hidden className="mt-px size-3.5 flex-none" />
      {note()}
    </p>
  );
}
