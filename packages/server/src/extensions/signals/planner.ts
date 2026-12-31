// Doodle plans one ticket and keeps what came of it on the ticket
// (plan-run.ts does the run): the plan, a question for the team, or that it is
// better explored. A ticket changed or taken away meanwhile keeps nothing.

import { randomUUID } from "node:crypto";
import { basename } from "node:path";

import {
  type Claude,
  type KobbleStore,
  type LogEvent,
  logEvent,
  type TicketPlan,
} from "@software-factory/core";

import { changeGroup } from "./group-change.ts";
import { planTicket } from "./plan-run.ts";
import type { Planned } from "./plan-said.ts";
import { planKind, wordsKey } from "./rules.ts";
import type { SortGroup } from "./sorter-helpers.ts";
import { without } from "./without.ts";

type Options = {
  claude: Claude;
  project: string;
  factory: string;
  store: () => KobbleStore | null;
  changed: () => void;
};

export const logOn = (
  project: string,
  what: LogEvent,
  why: string,
  group?: SortGroup,
): void => {
  logEvent({
    what,
    why,
    project: basename(project),
    ...(group?.ticket?.number ? { card: group.ticket.number } : {}),
  });
};

export class Planner {
  private readonly options: Options;
  private at: { id: string; session: string; stopped: boolean } | null = null;

  constructor(options: Options) {
    this.options = options;
  }

  // The ticket being planned now.
  get id(): string | null {
    return this.at?.id ?? null;
  }

  // Cuts the run short; nothing of it is kept.
  stop(why: string): void {
    if (!this.at) return;
    this.at.stopped = true;
    this.options.claude.interrupt?.(this.at.session, why);
  }

  // Refused with why when Doodle could not plan it.
  async plan(before: SortGroup): Promise<void> {
    const store = this.options.store();
    if (!store) return;
    const at = { id: before.id, session: "", stopped: false };
    this.at = at;
    this.options.changed();
    try {
      const planned = await planTicket(this.options.claude, {
        group: before,
        signals: before.signals.flatMap(
          (one) => store.get("signals", one) ?? [],
        ),
        others: store
          .sorting()
          .groups.filter((one) => one.id !== before.id)
          .map((one) => one.title),
        project: this.options.project,
        factory: this.options.factory,
        session: () => (at.session = randomUUID()),
      });
      if (!at.stopped) this.keep(store, before, planned);
    } catch (error) {
      if (!at.stopped) throw error;
    } finally {
      this.at = null;
      this.options.changed();
    }
  }

  private keep(store: KobbleStore, before: SortGroup, planned: Planned): void {
    const now = store.sorting().groups.find((one) => one.id === before.id);
    // As it was planned: the same words, and the same answers.
    if (
      !now ||
      wordsKey(now) !== wordsKey(before) ||
      now.plan?.state !== before.plan?.state ||
      now.plan?.answers.length !== before.plan?.answers.length
    )
      return;
    changeGroup(store, before.id, (group) => withPlan(group, planned));
    const { project } = this.options;
    if ("plan" in planned)
      logOn(project, "plan.made", "It waits to be built", before);
    else if ("ways" in planned)
      logOn(project, "plan.made", "The team picks one of the ways", before);
    else if ("question" in planned)
      logOn(project, "plan.asks", "Only the team can decide", before);
    else logOn(project, "plan.asks", "It is better explored", before);
  }
}

function withPlan(group: SortGroup, planned: Planned): SortGroup {
  // Really open after all: it is explored with Doodle.
  if ("explore" in planned) {
    const rest = without(group, "plan");
    return {
      ...rest,
      way: "open",
      kind: "explore",
      why: planned.explore.ask,
      opening: planned.explore,
    };
  }
  const base: Omit<TicketPlan, "state" | "lines" | "parts"> = {
    kind: planKind(group),
    at: new Date().toISOString(),
    of: wordsKey(group),
    answers: group.plan?.answers ?? [],
  };
  if ("ways" in planned)
    return {
      ...group,
      plan: { ...base, state: "planned", lines: [], ...planned.ways },
    };
  return {
    ...group,
    plan:
      "question" in planned
        ? {
            ...base,
            state: "asking",
            lines: [],
            parts: [],
            question: planned.question,
          }
        : { ...base, state: "planned", ...planned.plan },
  };
}
