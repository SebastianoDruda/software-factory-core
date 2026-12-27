// What a person presses to have Mimic try the apps: Start and Check again,
// the suggested people, and a card for what is missing. What came of it is
// read with the tests (the page reads it again when it changes).

import { useState } from "react";

import { messageOf, post } from "@/api/client";
import { readAgain } from "@/api/query";

const PATH = "/api/kobble/testing/access";

export function useAccess() {
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const send = (path: string, body: object = {}) => {
    setProblem(null);
    setBusy(true);
    post<unknown>(path, body)
      .then(() => readAgain("tests"))
      .catch((error: unknown) => {
        setProblem(messageOf(error));
      })
      .finally(() => {
        setBusy(false);
      });
  };
  return {
    problem,
    busy,
    check: () => {
      send(PATH);
    },
    addPeople: (names: string[]) => {
      send(`${PATH}/people`, { names });
    },
    addCard: (app: string) => {
      send(`${PATH}/card`, { app });
    },
  };
}

export type Access = ReturnType<typeof useAccess>;
