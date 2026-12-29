import assert from "node:assert/strict";
import { test } from "node:test";

import { mayWrite } from "../src/extensions/github/may-write.ts";
import type { Cli } from "../src/github-cli.ts";

const cli = (): Cli =>
  ({
    run: (args: string[]) => {
      const path = args[1] ?? "";
      if (path === "user")
        return Promise.resolve({ code: 0, out: "owner\n", err: "" });
      const permission = { mate: "write", stranger: "read" }[
        path.split("/").at(-2) ?? ""
      ];
      return Promise.resolve(
        permission
          ? { code: 0, out: `${permission}\n`, err: "" }
          : { code: 1, out: "", err: "Not Found" },
      );
    },
  }) as unknown as Cli;

test("the owner and who may write are the team, a reader is not", async () => {
  const ask = (login: string) => mayWrite(cli(), "a/b", login);
  assert.equal(await ask("owner"), true);
  assert.equal(await ask("mate"), true);
  assert.equal(await ask("stranger"), false);
  assert.equal(await ask("ghost"), null);
  assert.equal(await ask("app/actions"), null);
});
