// All tests: on the newest main, each product's verify and the reports, then
// the push through the git hooks. Code they passed on already is only pushed.
// The Quick check is the same with only the checks near the change
// (quick-checks.ts); it runs all of them when those cannot say enough.

import { publishBranch } from "./branches.ts";
import { keptOf } from "./check-report.ts";
import {
  changedFiles,
  type CheckOutcome,
  type CheckResult,
  checkOnce,
  checksFor,
  type Earlier,
} from "./checks.ts";
import { headOf } from "../../../push.ts";
import { fileHeavy, heavierReport, weighToCard } from "./heavy-check.ts";
import { withRoom } from "./disk-pause.ts";
import type { CodeHostCall } from "../../../code-host-calls.ts";
import { installIfStale } from "./install.ts";
import { installReport, installStop } from "./install-stop.ts";
import {
  checksOfParts,
  type Part,
  type Red,
  whatFailed,
} from "./failed-only.ts";
import type { Answer, LineTools } from "./line-tools.ts";
import { codeOf, type Keeping } from "./kept.ts";
import { notKept, timedCodeHost } from "./step-parts.ts";
import { onNewestMain } from "./newest-main.ts";
import { lintBroke, quickChecks } from "./quick-checks.ts";
import { realShell } from "../../../checks/shell.ts";
import { runChecks } from "./run-checks.ts";
import { type Outcome, outcomeOf } from "./walk.ts";

// Bolt's turns within this step: the newest main clashes, a check got heavier.
type Turns = {
  newestMain: () => Promise<Answer>;
  heavier: (report: string) => Promise<Answer>;
};

// What a red round leaves for the next one.
const redOf = ({ passed, failed, head }: CheckOutcome): Earlier | undefined =>
  !passed && failed && head ? { failed, head } : undefined;

export class ChecksStep {
  private readonly tools: LineTools;
  private readonly turns: Turns;
  // The checks round before, while the checks are red: the next round runs
  // only what failed and what changed since.
  private earlier: Earlier | undefined;
  // What failed, the last time all tests were red here.
  red: Red | null = null;
  // Whether the last red checks were only tests that ran out of time.
  timedOut = false;
  // What failed before a card was mended: its quick check runs that again.
  mended: Part[] | null = null;
  // The code the checks passed on, among what the card's run keeps.
  private readonly keeping: Keeping;

  // What asks GitHub is asked again while it does not answer, with no time
  // limit of its own; the checks themselves run once.
  private readonly again: CodeHostCall;

  constructor(tools: LineTools, keeping: Keeping, turns: Turns) {
    this.tools = tools;
    this.keeping = keeping;
    this.turns = turns;
    this.again = timedCodeHost(tools.during ?? notKept, {
      onActivity: tools.onActivity,
      ...(tools.wait ? { wait: tools.wait } : {}),
      within: null,
    });
  }

  async run(quick = false): Promise<Outcome> {
    this.timedOut = false;
    const { card, at, codeHost, onActivity } = this.tools;
    const copy = await this.again(() => at.build());
    const settle = () => {
      this.keeping.changedSinceTried();
      return this.turns.newestMain();
    };
    const clashed = await onNewestMain(
      copy,
      settle,
      onActivity,
      this.tools.onFiles,
    );
    if (clashed)
      return { kind: "stop", text: clashed.blocked, note: "blocked" };
    const publish = async () => {
      await this.again(async () => this.tools.stillOurs?.());
      return await (this.tools.during ?? notKept)("push", undefined, () =>
        publishBranch(copy.path, card, this.again),
      );
    };
    const passedOn = this.passedOn(await codeOf(copy.path), quick);
    if (passedOn) {
      onActivity(`${passedOn} passed on this code already`);
      const refused = await publish();
      return refused === null
        ? { kind: "pass" }
        : { kind: "fail", report: refused };
    }
    const base = await this.again(() => codeHost.baseBranch());
    const unready = await this.install(copy.path, base);
    if (unready) return unready;
    return await this.check(copy.path, base, quick, publish);
  }

  // The checks themselves, and the push when they pass.
  private async check(
    copy: string,
    base: string,
    quick: boolean,
    publish: () => Promise<string | null>,
    all = !quick,
  ): Promise<Outcome> {
    const { card, onActivity } = this.tools;
    const only = all ? null : await this.near(copy, base);
    // What a check that got heavier says, for Bolt.
    const weight: { heavier?: string | null } = {};
    const once = () =>
      checkOnce({
        copy,
        available: this.tools.available,
        base,
        card: card.number,
        cards: this.tools.cards,
        disk: this.tools,
        ...(this.tools.now ? { now: this.tools.now } : {}),
        ...(this.tools.shell ? { shell: this.tools.shell } : {}),
        onActivity,
        // Heavier than before: to Bolt first, not pushed yet.
        publish: async (results) => {
          weight.heavier = only ? null : await this.weigh(results);
          return weight.heavier ?? (await publish());
        },
        ...(only ? { only } : {}),
        ...(this.earlier && !only ? { earlier: this.earlier } : {}),
      });
    const outcome = await withRoom(this.tools, once, (one) => !one.passed);
    if (only && lintBroke(outcome.results ?? [])) {
      onActivity("The lint near the change broke down: running all tests now");
      return await this.check(copy, base, quick, publish, true);
    }
    if (weight.heavier) return await this.lighter(copy, weight.heavier, quick);
    this.earlier = only ? undefined : redOf(outcome);
    this.timedOut = outcome.timedOut === true;
    if (!outcome.passed)
      return {
        kind: "fail",
        report: only ? outcome.report : await this.named(copy, outcome),
      };
    const code = await codeOf(copy);
    this.keeping.set(only ? { quick: code } : { tested: code });
    return { kind: "pass" };
  }

  // The report of all tests, with what failed said first: the run's history
  // keeps its first lines.
  private async named(copy: string, outcome: CheckOutcome): Promise<string> {
    const { available, shell } = this.tools;
    const failed = await whatFailed(
      { copy, available, runIn: (at, own) => runChecks(at, own, shell) },
      outcome.results ?? [],
    );
    const report = [failed.what.join("\n"), outcome.report]
      .filter(Boolean)
      .join("\n\n");
    const kept = keptOf(outcome.results ?? []);
    this.red = { ...failed, report, kept, timedOut: this.timedOut };
    return report;
  }

  // What passed on this code already, in words.
  private passedOn(code: string, quick: boolean): string | null {
    const { kept } = this.keeping;
    if (kept.tested === code) return "All tests";
    return quick && kept.quick === code ? "The quick check" : null;
  }

  // The checks near the change; null: all of them. A code host that cannot
  // merge has no merge line, so nothing would run them all later.
  private async near(copy: string, base: string) {
    const { available, codeHost, onActivity } = this.tools;
    const near = codeHost.merge
      ? quickChecks(
          copy,
          available,
          await changedFiles(copy, base),
          onActivity,
          this.mended !== null,
        )
      : null;
    if (!near) onActivity("Running all tests now, before it is tried");
    return near && this.mended
      ? [...checksOfParts(copy, available, this.mended), ...near]
      : near;
  }

  // What the checks cost, kept; what Bolt is told when this card made one
  // heavier, null when it did not.
  private async weigh(results: CheckResult[]): Promise<string | null> {
    const { costs, cards, onActivity, heavyToCard } = this.tools;
    if (!costs) return null;
    if (heavyToCard) {
      await weighToCard(costs, results, cards, onActivity);
      return null;
    }
    const { heavier, heavy } = costs.weigh(results);
    await fileHeavy(cards, heavy, onActivity);
    if (heavier.length === 0) return null;
    const names = heavier.map((one) => one.check).join(", ");
    onActivity(`Heavier with this card: ${names}. Making it lighter`);
    return heavierReport(heavier);
  }

  // Bolt makes it lighter, and what it changed is checked again: no round of
  // fixing, and asked once a card, so a card never stops here for its weight.
  private async lighter(
    copy: string,
    report: string,
    quick: boolean,
  ): Promise<Outcome> {
    this.earlier = { failed: [], head: await headOf(copy) };
    const outcome = outcomeOf(await this.turns.heavier(report));
    return outcome.kind === "pass" ? await this.run(quick) : outcome;
  }

  // The packages the checks stand on, installed first: what does not install
  // is npm's to say, not a red test's. A download that did not come through
  // waits; anything else goes to Bolt with all npm said.
  private async install(copy: string, base: string): Promise<Outcome | null> {
    const { card, available } = this.tools;
    const shell = this.tools.shell ?? realShell;
    const changed = await changedFiles(copy, base);
    const folders = [
      copy,
      ...checksFor(copy, available, changed).map((check) => check.folder),
    ];
    for (const folder of new Set(folders)) {
      const installed = await withRoom(
        this.tools,
        () => installIfStale(copy, folder, shell),
        (one) => !one.ok,
      );
      if (installed.ok) continue;
      return (
        installStop(installed.output, card.thread, this.tools.now?.()) ?? {
          kind: "fail",
          report: installReport(installed.output),
        }
      );
    }
    return null;
  }
}
