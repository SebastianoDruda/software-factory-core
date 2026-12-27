// The people's row: the personas there are, or one suggested for each kind of
// user, added only on the press.

import { Plus, Users, X } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { TestPersona } from "@/api/client";
import type { Access as State } from "@/api/schemas/testing";
import { PersonaFace } from "@/components/kobold-face";
import { Button } from "@/components/ui/button";

import { Row } from "./access-row";
import type { Access } from "./use-access";

export function People({
  state,
  personas,
  access,
}: Readonly<{ state: State; personas: TestPersona[]; access: Access }>) {
  const t = useTranslation().t;
  const icon = <Users aria-hidden />;
  const name = t("testing.access.people");
  if (personas.length > 0)
    return (
      <Row
        sign="done"
        icon={icon}
        name={name}
        says={personas.map((one) => one.name).join(", ")}
      />
    );
  if (state.people)
    return (
      <Row
        sign="yours"
        icon={icon}
        name={name}
        says={t("testing.access.onePerKind")}
      >
        <Suggested people={state.people} access={access} />
      </Row>
    );
  return (
    <Row
      sign={state.running ? "todo" : "yours"}
      icon={icon}
      name={name}
      says={state.running ? "" : t("testing.access.noPeople")}
    >
      {!state.running && state.peopleProblem && (
        <p className="text-xs leading-snug break-words">
          {state.peopleProblem}
        </p>
      )}
    </Row>
  );
}

// One person for each kind of user the project names; nobody is added before
// the press.
function Suggested({
  people,
  access,
}: Readonly<{ people: NonNullable<State["people"]>; access: Access }>) {
  const t = useTranslation().t;
  const [out, setOut] = useState<string[]>([]);
  const kept = people.filter((one) => !out.includes(one.name));
  return (
    <>
      <ul className="grid w-full grid-cols-1 gap-2 md:grid-cols-3">
        {kept.map((one) => (
          <li
            key={one.name}
            className="flex min-w-0 items-start gap-3 rounded-xl border border-border py-3 pr-2 pl-3 text-foreground"
          >
            <PersonaFace face={one.face} size={40} />
            <span className="grid min-w-0 flex-1 gap-0.5 break-words">
              <span className="font-semibold">{one.name}</span>
              <span className="text-xs leading-snug text-muted-foreground">
                {one.place}
              </span>
              <span className="text-xs leading-snug text-muted-foreground">
                {one.about}
              </span>
            </span>
            <Button
              size="icon-xs"
              variant="ghost"
              aria-label={t("testing.access.leaveOut", { name: one.name })}
              onClick={() => {
                setOut([...out, one.name]);
              }}
            >
              <X aria-hidden />
            </Button>
          </li>
        ))}
      </ul>
      <Button
        size="pill-sm"
        className="w-fit"
        busy={access.busy}
        disabled={kept.length === 0}
        onClick={() => {
          access.addPeople(kept.map((one) => one.name));
        }}
      >
        <Plus aria-hidden />
        {t("testing.access.add", { count: kept.length })}
      </Button>
    </>
  );
}
