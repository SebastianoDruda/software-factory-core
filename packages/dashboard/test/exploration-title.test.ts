import assert from "node:assert/strict";
import { test } from "node:test";

import { titleShown } from "../src/lib/exploration-title.ts";

test("an exploration without a name of its own is never called New idea", () => {
  const words = () => "Not named yet, translated";
  for (const title of ["Not named yet", "New idea"])
    assert.equal(titleShown(title, words), "Not named yet, translated");
  assert.equal(titleShown("Print the orders", words), "Print the orders");
});
