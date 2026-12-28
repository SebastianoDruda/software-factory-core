// One conversation of the Expert's own: its guide, its rights (Doodle's, in a
// copy of its own) and a session of its own, asked once and then, when its answer has to be said
// again, resumed. A run that fails (or cannot start) is a result that is not
// ok, never a throw.

import { randomUUID } from "node:crypto";

import type { Claude } from "@software-factory/core";

import type { TurnRights } from "../../coach/talk.ts";

export function expertRun(
  on: { claude: Claude; project: string },
  how: { rights: TurnRights; instructions: string; timeLimitMs: number },
) {
  const session = randomUUID();
  return (prompt: string, resume: boolean) =>
    on.claude
      .run({
        agent: "explorer",
        cwd: on.project,
        prompt,
        ...how.rights,
        instructions: how.instructions,
        session: { id: session, resume },
        once: true,
        timeLimitMs: how.timeLimitMs,
        onActivity: () => undefined,
      })
      .catch(() => ({ ok: false as const, text: "" }));
}
