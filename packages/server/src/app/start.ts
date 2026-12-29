// Starts a project's factory on this computer: its session and its server,
// with Kobble's extensions and kits. The software-factory command starts it
// this way, and so can another app that embeds the factory: it may say
// which extensions run (`only`), bring kits and extension modules of its
// own, and leave the page out (headless), using the factory through its
// API. What keeps the factory from starting comes back as problems, in
// plain words, rather than only printed.

import { readFileSync } from "node:fs";
import { basename, join } from "node:path";

import {
  type Claude,
  Codex,
  FACTORY_FOLDER,
  hasFactory,
  type Kit,
  kobbleHome,
  WarmClaude,
} from "@software-factory/core";
import { allKits } from "@software-factory/kits";
import { templateFolder } from "@software-factory/knowledge-base";
import { guidesFolder, templatesFolder } from "@software-factory/skills";

import { appToken } from "../app-token.ts";
import { endLife, startLife } from "../log/life.ts";
import { noteFactory } from "../known-folders.ts";
import {
  alreadyRunning,
  forgetRunning,
  keepRunning,
  otherKobble,
} from "../owner/running.ts";
import type { Cli } from "../github-cli.ts";
import { computerTools } from "../installables.ts";
import { cardCommand } from "../cards/command.ts";
import { withCardDoor } from "../cards/door.ts";
import { withMemory } from "../memory/agents.ts";
import { playwrightBrowser } from "../kobble/browser.ts";
import { type ExtensionModule, setupsOf } from "../plugs/extension.ts";
import { Refused } from "../refused.ts";
import { Session } from "../session.ts";
import type { TestsRunOn } from "./assemble.ts";
import {
  listening,
  resumeParts,
  runningPartsOf,
  stopper,
} from "./start-parts.ts";
import { type RestartReason, Restarts } from "../updates/restarts.ts";
import { addOnModules, KOBBLE_MODULES } from "./modules.ts";
import { type Reach, THIS_COMPUTER } from "./reach.ts";
import { startServer } from "./server.ts";

// Kobble's page, built (packages/dashboard/dist, bundled the same way in a
// release).
export const PAGE = join(
  import.meta.dirname,
  "..",
  "..",
  "..",
  "dashboard",
  "dist",
);

export type FactoryStart = {
  // The project: its factory folder (factory/) is used.
  project: string;
  // Where it listens; 0: a free port. None: 4300.
  port?: number;
  // Which extensions run, by id, whatever the company file says; the ones
  // always needed (Factory) run anyway. None: as the company file says.
  only?: string[];
  // Kits of the app's own, asked before Kobble's to recognise a product;
  // Kobble's stay there too.
  kits?: Kit[];
  // Extension modules of the app's own, in the same shape as Kobble's and
  // put together with the same checks (needs, slots, one id each).
  extensions?: ExtensionModule[];
  // Without the page: the factory is used only through its API, and the
  // project must have its factory already (setting one up needs the page).
  headless?: boolean;
  // Who besides this computer may reach it. None: only this computer.
  reach?: Reach;
  // Claude Code as the factory's kobolds use it. None: the one on this
  // computer (CLAUDE_PATH, or `claude`).
  claude?: Claude & { stop?: (why: string) => void };
  // Codex app-server runner. None: start it with CODEX_PATH or `codex`.
  codex?: Claude &
    Partial<Pick<Codex, "models" | "status">> & {
      stop?: (why: string) => void;
    };
  // The parts to start once it runs, by id (those that ran before the
  // factory started again on a new Kobble).
  resume?: string[];
  // Starts the factory again on a new Kobble, with the parts that ran and
  // why (the command gives it).
  restartFactory?: (resume: string[], reason: RestartReason) => Promise<void>;
};

export type StartedFactory = {
  ok: true;
  // Where it answers (http://localhost:<port>), its API under /api.
  address: string;
  port: number;
  // The factory's app token, for its API under /api/app/ (sent as
  // Authorization: Bearer <token>).
  token: string;
  // Settings in factory.json this Kobble does not know, by full name
  // ("prototype.situations"): it dropped them; a warning, not a failure.
  unknownSettings: string[];
  // The parts running now, by id: what to start again after a new Kobble.
  runningParts: () => string[];
  // Stops what the factory started (its parts, its background work, its
  // agents) and lets go of the port. Why is written into Kobble's log.
  stop: (why: string) => Promise<void>;
};

export type NotStarted = { ok: false; problems: string[] };

// What the tests put in place of GitHub and of the apps persona tests use.
type StandIns = { cli?: Cli; testsRunOn?: TestsRunOn };

// And what the hub tells each project's factory: where its page is.
type Inside = StandIns & {
  pageAt?: () => string;
  // The restarts of the whole of Kobble, and the project's name in them.
  restarts?: Restarts;
  name?: string;
  // The version on disk when it is not the running one (a test's stand-in).
  onDisk?: () => string | null;
};

export async function startFactory(
  options: FactoryStart,
): Promise<StartedFactory | NotStarted> {
  startLife(kobbleHome(), "A project's factory was started");
  const started = await startWith(options, {});
  if (!started.ok) {
    endLife(
      "kobble.stopped",
      `It did not start: ${started.problems.join("; ")}`,
    );
    return started;
  }
  return {
    ...started,
    stop: async (why) => {
      await started.stop(why);
      endLife("kobble.stopped", why);
    },
  };
}

export async function startWith(
  options: FactoryStart,
  standIns: Inside,
): Promise<StartedFactory | NotStarted> {
  const modules = [
    ...KOBBLE_MODULES,
    ...addOnModules(standIns.cli),
    ...(options.extensions ?? []),
  ];
  const why = await whyNot(options);
  if (why !== null) return notStarted(why);
  // Every agent gets the project's shared memory (memory/agents.ts).
  const claude = withMemory(
    options.claude ?? new WarmClaude(process.env.CLAUDE_PATH ?? "claude"),
  );
  // A Codex builder reads and files cards through Kobble (cards/door.ts).
  const codex = withCardDoor(
    withMemory(options.codex ?? new Codex()),
    (args, cwd, out) => cardCommand(args, modules, cwd, out),
  );
  const opened = openSession(options, modules, claude, codex);
  if (!opened.ok) return opened;
  const { session } = opened;
  const own = ownRestarts(options, standIns);
  const { server, changed } = startServer({
    ...serverOptions(options),
    ...restartOf(options, standIns, own),
    session,
    modules,
    ...standIns,
  });
  opened.follow(changed);
  const factory = join(options.project, FACTORY_FOLDER);
  const stop = stopper(session, [claude, codex], server, () => {
    own?.close();
    forgetRunning(factory);
  });
  const failed = await listening(server);
  if (failed !== null) {
    await stop("The factory cannot listen");
    return notStarted(`The factory cannot listen: ${failed}`);
  }
  resumeParts(session, options.resume ?? []);
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;
  const token = appToken(factory);
  keepRunning(factory, port, standIns.pageAt?.());
  // The hub tidies this project's copies while its factory is closed.
  noteFactory(kobbleHome(), options.project);
  return {
    ok: true,
    address: `http://localhost:${String(port)}`,
    port,
    token,
    unknownSettings: unknownSettingsOf(session),
    runningParts: () => runningPartsOf(session),
    stop,
  };
}

// An app's own factory alone decides about its restart; under the hub the
// hub does, for all its projects.
function ownRestarts(options: FactoryStart, standIns: Inside): Restarts | null {
  const { restartFactory } = options;
  if (standIns.restarts || !restartFactory) return null;
  return new Restarts({
    restart: ([reason], running) =>
      restartFactory(running[0]?.parts ?? [], reason),
  });
}

// The factory's place in Kobble's restarts, where it can start again.
function restartOf(
  { project }: FactoryStart,
  { name, onDisk, restarts: shared }: Inside,
  own: Restarts | null,
) {
  const restarts = shared ?? own;
  if (!restarts) return {};
  return {
    restart: {
      restarts,
      name: name ?? basename(project),
      ...(onDisk ? { onDisk } : {}),
    },
  };
}

// What keeps the factory from starting at all, said before anything does:
// headless with no factory to use, or a Kobble that serves the project
// already (a second builder would work the same cards in the same copies).
async function whyNot(options: FactoryStart): Promise<string | null> {
  const factory = join(options.project, FACTORY_FOLDER);
  if (options.headless && !hasFactory(factory))
    return `There is no factory in ${options.project} yet: set it up with its page first (software-factory, there).`;
  const other = await otherKobble(factory);
  return other === null ? null : alreadyRunning(other);
}

// The settings in factory.json this Kobble dropped, as the state tells them.
function unknownSettingsOf(session: Session): string[] {
  const state = session.state();
  return state.mode === "factory" ? state.unknownSettings : [];
}

// What the server takes from the start: its page (none headless), its
// port and who may reach it.
function serverOptions(options: FactoryStart) {
  return {
    page: options.headless ? null : PAGE,
    port: options.port ?? 4300,
    reach: options.reach ?? THIS_COMPUTER,
  };
}

// The session, or what keeps it from opening (headless, any problem does:
// nobody would see it on a page). `follow` gives it the server's telling
// of changes, once there is a server.
function openSession(
  options: FactoryStart,
  modules: ExtensionModule[],
  claude: Claude & { stop?: (why: string) => void },
  codex: Claude &
    Partial<Pick<Codex, "models" | "status">> & {
      stop?: (why: string) => void;
    },
):
  | { ok: true; session: Session; follow: (changed: () => void) => void }
  | NotStarted {
  let changed = () => {};
  let session: Session;
  try {
    session = sessionFor(options, modules, claude, codex, () => {
      changed();
    });
  } catch (error) {
    claude.stop?.("The factory did not open");
    codex.stop?.("The factory did not open");
    if (error instanceof Refused) return notStarted(error.message);
    throw error;
  }
  const problems = session.problems();
  if (options.headless && problems.length > 0) {
    session.close();
    claude.stop?.("The factory has problems");
    codex.stop?.("The factory has problems");
    return { ok: false, problems };
  }
  return {
    ok: true,
    session,
    follow: (told) => {
      changed = told;
    },
  };
}

function notStarted(problem: string): NotStarted {
  return { ok: false, problems: [problem] };
}

function sessionFor(
  options: FactoryStart,
  modules: ExtensionModule[],
  claude: Claude,
  codex: Claude & Partial<Pick<Codex, "models" | "status">>,
  onChange: () => void,
): Session {
  return new Session({
    project: options.project,
    available: {
      extensions: modules.map((module) => module.extension),
      kits: [...(options.kits ?? []), ...allKits],
      ...(options.only ? { only: options.only } : {}),
    },
    templates: {
      knowledgeBase: templateFolder,
      agents: join(templatesFolder, "AGENTS.md"),
    },
    onChange,
    coach: {
      claude,
      guide: ["setup-coach.md", "setup-look.md"]
        .map((name) => readFileSync(join(guidesFolder, name), "utf8"))
        .join("\n"),
      ideaGuide: readFileSync(join(guidesFolder, "idea-coach.md"), "utf8"),
      // The setup plug: each tracker add-on's own setup.
      trackers: setupsOf(modules),
      builderBrowser: playwrightBrowser,
    },
    codex,
    tools: computerTools(),
  });
}
