# Mimic tries what Bolt built (card #1027)

https://github.com/danielplan/software-factory-core/issues/1027

## Plan and checks

The card's agreed plan: the step is "Mimic tries it", with Mimic's face and name
while it tries and on its page; "Try it" is only the button; one page about
using an app like a person, read for both of Mimic's jobs.

- [x] By tests: the step's name (`server/test/mimic-tries.test.ts`); name, face
      detection, team words, older name (`dashboard/test/mimic-tries.test.ts`);
      the shared page, a project's own pages, no card or plan in a persona's day
      (`server/test/like-a-person.test.ts`).
- [x] Seen: see the pictures of this run.
- [x] Real AI, three runs each before and after.

## Reach

- Step name: flow (`flow-steps.ts`), stage line, board chip, How it builds, run history (by id).
- Words: merge question, review box, settings help, server messages that said "Try it".
- Mimic at work: board card, opened card (Live and Card tab), builder pill, sidebar faces, team panel.
- Kobold words: `meet.json`, `shell.json`, `settings.json`; docs.
- Board gallery (X-6) is Planning's whiteboard cards: no Factory card there. The demo's Factory board has #920 instead.

## Real AI comparison

Card: #962's code at `34c87cb0` (read-only, no product started), model sonnet.
Persona: one hurried day in a small made-up shop (the demo Shop is a skeleton
with nothing to press twice) whose "Place order" takes every press.

| Finding                              | Before | After |
| ------------------------------------ | ------ | ----- |
| Merge skips "merge anyway"           | 2 of 3 | 3 of 3 |
| Merge during a Resolve is lost       | 2 of 3 | 2 of 3 |
| Stop on a waiting merge doesn't hold | 2 of 3 | 3 of 3 |
| Double order on the persona's day    | 3 of 3 | 3 of 3 |

The persona side failed twice on the way (1 of 3, then 0 of 3) until the
sentence "In a hurry, or when a press shows nothing at once" was back. The
card runs used the first wording of the shared page; no app ran there.

## Built

- Server: `flow-steps.ts`, `builder/running.ts` (`startJob`, `trying`), `factory-view.ts`, `api-builder.ts`.
- Dashboard: `extensions/factory/mimic.tsx`, `trying.ts`, `step-names.ts`; `lib/meet-view.ts`, `shell-view.ts`.
- Skills: `try-it/docs/like-a-person.md`; `prompts.ts` puts it into the persona skill, `first-message.ts` into the try step.

## Later

- The three #962 findings above look real on main: worth a card.

## Feature check

### Journeys

In the copy's demo, with the real AI. Made there: cards #921 to #924 (two
README lines, two lines on the shop's first page), three persona runs. The
builder is off again and Testing is installed again.

1. **A card while Mimic tries it** (#920 elsewhere; #922 to #924 here): board,
   opened card, Live tab, sidebar faces. All say Mimic; Bolt rests.
   ![live](issue-1027-check-922-panel.png)
2. **A card and a persona run at once**: the face says "Trying #923 and testing
   with a persona". ![both](issue-1027-check-both.png)
3. **Review and Done**: "Mimic's page", "Try it" is only the button, in en, de,
   it at 1440 and 390; nothing wider than the screen, no console errors.
4. **How it builds, the kobolds panel, Settings, Sprocket** (both jobs).
5. **Testing removed**: #924 was still tried by Mimic.
   ![without Testing](issue-1027-check-no-testing-live.png)
6. **A sign with the older name** "Try it" on #920 shows as "Mimic tries it".

### The comparison again, with the final wording

Run with `factory/scratch/compare.mjs check` (#962's code, read-only, sonnet).

| Finding (of 3 runs)           | Before | Set A | Set B |
| ----------------------------- | ------ | ----- | ----- |
| Merge skips "merge anyway"    | 2      | 2     | 2     |
| Merge during a Resolve lost   | 2      | 3     | 2     |
| Stop on a waiting merge       | 2      | 0     | 2     |
| Double order, persona's day   | 3      | 3     |       |

Set A misses the plan's bar for one finding, set B meets it. The owner is
asked. The demo's Shop has nothing to press twice, so the persona side stays
on the made-up shop. Some of these read-only runs tried to write probe tests
in their scratch copies; those copies are deleted.

### Fixed while checking

- Italian: Mimic's job sentence had the wrong plural; the two-jobs tooltip read
  as "tries the card and with a person".
- Two docs sentences broken by the rename (copy start, closed copies).

### Later

- While Mimic tries a card on another computer, the line under the stages still
  says "Building on …'s computer".
- How it builds shows Kobble's own page even where the project has its own.
- #962's merge faults, and one more seen once: two cards merged at nearly the
  same moment may skip the tests.

### After the owner's answer (2026-12-26)

The owner chose to measure more: **six more runs each**, old and new
instructions on the same code; the bar is unchanged and all the numbers go on
the card. **Not done yet.** The step that followed only settled the merge of
main (#996, #1036): the docs index, and Mimic's name in main's new pages.
Main added a line about what must always work to `try-it/SKILL.md`.
