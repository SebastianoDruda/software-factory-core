// Where one card is on the board right now, asked of GitHub for that issue
// alone: its item, its column and whether it is closed; and putting it in a
// column, checked against that first.

import { STAGES, type Stage, type StageMap } from "../../api.ts";
import type { Cli } from "../../github-cli.ts";
import { answer } from "../../github-cli.ts";
import { type Place, putInStage } from "./on-board.ts";
import type { SeenBoard } from "./seen-board.ts";

export type PlaceNow = {
  projectId: string;
  itemId: string;
  column: string;
  closed: boolean;
  // Archived on the board: its list of cards leaves it out.
  archived: boolean;
};

type Answer = {
  data?: {
    repository?: {
      issue?: {
        state: string;
        projectItems: {
          nodes: {
            id: string;
            isArchived?: boolean;
            project: { id: string; number: number; owner: { login?: string } };
            fieldValueByName: { name?: string } | null;
          }[];
        };
      } | null;
    };
  };
};

// None when the issue is not on this board.
export async function placeNow(
  cli: Cli,
  on: { repository: string; board: number },
  number: number,
): Promise<PlaceNow | null> {
  const [owner = "", name = ""] = on.repository.split("/");
  const read = JSON.parse(
    answer(
      await cli.run([
        "api",
        "graphql",
        "-f",
        `query={ repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) {` +
          ` issue(number: ${String(number)}) { state projectItems(first: 20) { nodes {` +
          ` id isArchived project { id number owner { ... on User { login } ... on Organization { login } } }` +
          ` fieldValueByName(name: "Status") { ... on ProjectV2ItemFieldSingleSelectValue { name } }` +
          ` } } } } }`,
      ]),
    ),
  ) as Answer;
  const issue = read.data?.repository?.issue;
  const item = issue?.projectItems.nodes.find(
    (one) =>
      one.project.number === on.board &&
      one.project.owner.login?.toLowerCase() === owner.toLowerCase(),
  );
  if (!issue || !item) return null;
  return {
    projectId: item.project.id,
    itemId: item.id,
    column: item.fieldValueByName?.name ?? "",
    closed: issue.state === "CLOSED",
    archived: item.isArchived === true,
  };
}

type OnBoard = {
  cli: Cli;
  board: { repository: string; board: number; stages: StageMap };
  seen: SeenBoard;
};

export const stageOf = (stages: StageMap, column: string): Stage | null =>
  STAGES.find((one) => stages[one] === column) ?? null;

// Where the card is right now; none when the board does not list it.
export async function nowOf(
  { cli, board, seen }: OnBoard,
  number: number,
): Promise<{ stage: Stage | null; closed: boolean } | null> {
  const now = await placeNow(cli, board, number);
  if (!now) return null;
  const stage = stageOf(board.stages, now.column);
  const { column, closed } = now;
  seen.change(number, () => ({ stage, column, closed }));
  return { stage, closed };
}

// The card's column is checked on GitHub first: one there already is left.
// `made`: the item of a card just made here, which GitHub may not list yet;
// `find`: where to look when the issue says nothing of the board.
export async function moveCard(
  { cli, board, seen }: OnBoard,
  number: number,
  stage: Stage,
  made: Place | undefined,
  find: () => Promise<Place>,
): Promise<void> {
  const now = made ? null : await placeNow(cli, board, number);
  const at = now ?? made ?? (await find());
  if (!now || stageOf(board.stages, now.column) !== stage)
    await putInStage(cli, board, at, stage);
  seen.change(number, () => ({ stage, column: board.stages[stage] }));
}
