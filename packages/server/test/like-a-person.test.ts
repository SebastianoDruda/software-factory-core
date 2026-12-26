// One page about using an app like a person, read for both of Mimic's jobs.

import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { firstMessage } from "../src/extensions/factory/builder/first-message.ts";
import {
  dayPrompt,
  personaTestSkill,
} from "../src/extensions/testing/prompts.ts";
import { guideFiles } from "../src/skill-folder.ts";

const PERSON = /# Using an app like a person/;

// The page inside the skill: from its title to the next rule of a day.
const pageIn = (skill: string) =>
  skill.slice(skill.search(PERSON), skill.indexOf("- **Think aloud."));

// What the step that tries a card is told, with a project's own pages.
function told(own: Record<string, string> = {}) {
  const copy = mkdtempSync(join(tmpdir(), "mimic-"));
  for (const [name, text] of Object.entries(own)) {
    const file = join(copy, "factory", "try-it", name);
    mkdirSync(join(file, ".."), { recursive: true });
    writeFileSync(file, text);
  }
  return firstMessage({
    step: "try",
    card: { number: 7 },
    copy,
    guide: guideFiles(join(copy, "factory"), "try-it"),
    cardText: "## The card: #7 A thing",
    facts: [],
  });
}

describe("using an app like a person", () => {
  it("is read by Mimic on a card, who is told who it is", () => {
    const message = told();
    assert.match(message, /You are Mimic\./);
    assert.match(message, PERSON);
    assert.match(message, /press it twice/);
  });

  it("is read by Mimic living a persona's day", () => {
    const skill = personaTestSkill();
    assert.match(skill, PERSON);
    assert.match(skill, /press it twice/);
    assert.equal(skill.match(/press it twice/g)?.length, 1);
  });

  it("has nothing of a card or a plan in it", () => {
    const skill = personaTestSkill();
    const page = pageIn(skill);
    assert.match(page, /Giving up/);
    assert.doesNotMatch(page, /\bcards?\b|\bplan\b/i);
    const day = dayPrompt({
      story: "Nina shops on the bus.",
      of: 1,
      persona: { id: "nina", name: "Nina", place: "Bolzano", about: "" },
      app: "http://127.0.0.1:1/",
      shots: "/tmp/shots",
      number: 1,
      person: 0,
      day: { title: "Tue", situations: ["12:40 Orders soil"] },
      before: [],
    } as unknown as Parameters<typeof dayPrompt>[0]);
    assert.doesNotMatch(day, /\bcards?\b|\bplan\b/i);
  });

  it("keeps a project's own page for the step", () => {
    const ways = told({ "docs/our-way.md": "# Our way\n\n- On a phone.\n" });
    assert.match(ways, /You are Mimic\./);
    assert.match(ways, /docs\/our-way\.md/);
    const theirs = told({ "SKILL.md": "# Ours\n\nTry the checkout.\n" });
    assert.match(theirs, /Try the checkout\./);
    const person = told({ "docs/like-a-person.md": "# Ours\n\nUse a tablet." });
    assert.match(person, /Use a tablet\./);
    assert.doesNotMatch(person, PERSON);
  });
});
