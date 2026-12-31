// The cards in Review of the stand-in board (kobble-demo-board.ts) whose merge
// stopped and asks nothing: one whose sentence says it all, and one Mimic read
// the log of.

import type { KobbleStore } from "@software-factory/core";

import {
  downloadHalt,
  halt as haltOf,
  haltComment,
} from "../packages/server/src/extensions/factory/builder/halt-note.ts";
import { markComment } from "../packages/server/src/extensions/factory/builder/protocol.ts";
import { pageMark } from "../packages/server/src/extensions/factory/builder/review-note.ts";

const log = [
  "npm error path /shop/node_modules/image-tools",
  "npm error command sh -c node ./install.js",
  "npm error Error: connect ETIMEDOUT 203.0.113.53:443",
  "npm error     at createConnectionError (node:net:2124:14)",
  "npm error   errno: -110, code: 'ETIMEDOUT', syscall: 'connect'",
].join("\n");
const stopped = [
  {
    number: 908,
    title: "Show the opening hours on every shop page",
    halt: downloadHalt("merge", "downloads.example.com", log),
  },
  {
    number: 909,
    title: "Say why a payment was refused",
    halt: {
      ...haltOf("tests", "merge", "✘ tests (331 s)\nKilled: 9"),
      told: {
        headline: "It works, but it won't go in",
        means:
          "The tests were cut off twice, most likely because the computer ran out of memory.",
        advice:
          "Merge it again when less is running. The cut-off points to the computer, not to the change.",
        change: "Find out why the tests are cut off when this card is merged.",
      },
    },
  },
];
const tried = pageMark({
  word: "works",
  page: {
    title: "Say why a payment was refused",
    intro: "The shopper now reads why the bank refused.",
    lines: [
      {
        result: "works",
        text: "A refused card says why, in the shopper's language.",
        body: "",
      },
      {
        result: "works",
        text: "The order stays open, so they can pay another way.",
        body: "",
      },
    ],
    after: "",
  },
});
export function seedStopped(
  store: KobbleStore,
  ago: (hours: number) => string,
): void {
  for (const { number, title, halt } of stopped)
    store.put("cards", {
      id: String(number),
      number,
      title,
      body: "A made-up card whose merge stopped.",
      stage: "review",
      labels: [],
      closed: false,
      onBoard: true,
      waitsFor: [],
      comments: [
        {
          author: "acme-owner",
          body: markComment(`Built.\n\n${tried}`, "review-ready"),
          at: ago(2),
        },
        {
          author: "acme-owner",
          body: markComment(haltComment(halt), "halted"),
          at: ago(0.3),
        },
      ],
      at: ago(8),
    });
}
