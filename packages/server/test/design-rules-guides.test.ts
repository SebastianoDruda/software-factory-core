import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import { doodleFolder, skillsFolder } from "@software-factory/skills";

// How a team's correction becomes a design rule: Doodle writes it into the
// design page once the talk has settled it (cards 1028 and 1278), the builder
// writes what comes up later (card 850), and the feature check reads the same
// pages.

const flat = (text: string) => text.replace(/\s+/g, " ");
const skill = (name: string) =>
  flat(readFileSync(join(skillsFolder, name), "utf8"));

test("Doodle writes a correction into its design page and asks only on a clash", () => {
  const page = flat(
    readFileSync(join(doodleFolder, "docs/remember.md"), "utf8"),
  );
  assert.match(page, /how a part looks [^|]*\| that part's design page/);
  assert.match(page, /not after every sentence/);
  assert.match(page, /When their words go against what is written .*, ask/);
});

test("Doodle keeps direction and clear no's apart from likes", () => {
  const page = flat(
    readFileSync(join(doodleFolder, "docs/remember.md"), "utf8"),
  );
  assert.match(
    page,
    /how things are built [^|]*\| the shared memory, `taste\/`/,
  );
  assert.match(page, /will not do [^|]*\| the shared memory, `direction\/`/);
  assert.match(page, /Never for a dropped idea, a way that wasn't picked/);
  assert.match(page, /ask whether it still holds.*change that line/);
});

test("the builder writes design rules only from the team's words, and says each on the card's page", () => {
  const rules = skill("build/docs/screens.md");
  assert.match(rules, /Only what the team said becomes a rule/);
  assert.match(rules, /`Learned: …`/);
});

test("Build and Try it read the same design pages", () => {
  for (const file of ["build/docs/screens.md", "try-it/docs/screens.md"])
    assert.match(skill(file), /design pages \(`design` in `factory\.json`\)/);
});

test("the builder's pages count every state of a prototype", () => {
  assert.match(
    skill("build/docs/screens.md"),
    /what people agreed on, every state included/,
  );
  assert.match(
    skill("try-it/docs/screens.md"),
    /every state the prototype lists, by its address/,
  );
});
