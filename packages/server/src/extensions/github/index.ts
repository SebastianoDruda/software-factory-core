// The GitHub board add-on: work tracked on a GitHub board (a project),
// connected through the GitHub CLI on this computer, which keeps its own
// sign-in. It fills the `tasks` slot (the board's cards, cards.ts) and the
// `code` slot (branches and pull requests, code-host.ts), and sets up its
// board with the owner in the factory's first setup (board-setup.ts,
// through the setup plug).

import { dirname } from "node:path";

import { defineExtension } from "@software-factory/core";

import { stagesOf, field, labelOf } from "../../connect/fields.ts";
import { suggestStages } from "../../connect/stages.ts";
import { Refused } from "../../refused.ts";
import { githubSetup } from "./board-setup.ts";
import { githubCodeHost } from "./code-host.ts";
import {
  addOnRoutes,
  type ExtensionModule,
  type Host,
} from "../../plugs/extension.ts";
import type { Route } from "../../http.ts";
import { githubCards, type GitHubBoard } from "./cards.ts";
import { mayWrite } from "./may-write.ts";
import { SeenBoard } from "./seen-board.ts";
import { GitHub } from "./github.ts";
import {
  addIssueLabels,
  describeLabel,
  labelAbout,
  removeIssueLabels,
} from "./labels.ts";
import { type Cli, realCli } from "../../github-cli.ts";

export function githubAddOn(cli: Cli = realCli()): ExtensionModule {
  // Each board as last read, shared by everything that reads it.
  const seen = new Map<string, SeenBoard>();
  const seenOf = (board: GitHubBoard): SeenBoard => {
    const key = `${board.repository}#${String(board.board)}/${board.label}`;
    const found = seen.get(key) ?? new SeenBoard();
    seen.set(key, found);
    return found;
  };
  return {
    extension: defineExtension({
      id: "github",
      name: "GitHub board",
      about: "Work tracked on a GitHub board, through the GitHub CLI.",
      core: true,
      tracker: true,
      // Where the code lives: the only filler of the slot today.
      fills: ["code"],
    }),
    serve: (host) => ({
      routes: addOnRoutes(
        "github",
        routes(new GitHub(cli, host.stateChanged), host),
      ),
    }),
    codeHost: (repository) => githubCodeHost(cli, repository),
    setup: githubSetup(cli),
    tasks: (entry, factory) => {
      const board = entry as GitHubBoard;
      const read = seenOf(board);
      const cards = {
        ...githubCards(cli, board, undefined, dirname(factory), read),
        addLabels: async (number: number, labels: string[]) => {
          await addIssueLabels(cli, board.repository, number, labels);
          read.labelled(number, labels);
        },
        removeLabels: async (number: number, labels: string[]) => {
          await removeIssueLabels(cli, board.repository, number, labels);
          read.labelled(number, [], labels);
        },
        mayWrite: (login: string) => mayWrite(cli, board.repository, login),
        describeLabel: (label: string, about: string) =>
          describeLabel(cli, board.repository, label, about),
        labelAbout: (label: string) => labelAbout(cli, board.repository, label),
      };
      return { cards, repository: board.repository };
    },
  };
}

function routes(github: GitHub, host: Host): Record<string, Route> {
  return {
    "GET /status": () => github.status(),
    "POST /install": () => host.installTool("gh"),
    "POST /sign-in": (body) => {
      github.signIn(field(body, "more") === "yes");
    },
    "GET /repositories": () => github.repositories(),
    "GET /boards": (_body, url) =>
      github.boards(url.searchParams.get("owner") ?? ""),
    "GET /columns": async (_body, url) => {
      const columns = await github.columns(
        url.searchParams.get("repository") ?? "",
        Number(url.searchParams.get("board")),
      );
      return { columns, suggested: suggestStages(columns) };
    },
    "POST /connect": async (body) => {
      const repository = field(body, "repository");
      const board = Number(field(body, "board"));
      if (!/^[\w.-]+\/[\w.-]+$/.test(repository) || !Number.isInteger(board))
        throw new Refused("Choose a repository and a board.");
      const message = await github.check(repository, board);
      const stages = stagesOf(body, await github.columns(repository, board));
      host.connect({ repository, board, label: labelOf(body), stages });
      return { message };
    },
  };
}
