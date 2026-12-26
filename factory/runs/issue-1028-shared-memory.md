# A shared memory in small files (card #1028)

[Card #1028](https://github.com/danielplan/software-factory-core/issues/1028),
agreed on 2026-12-25. What should be true: each project has one shared memory
in small Markdown files. Agents add to it while people talk, it reaches
everybody by itself, and every agent works by it.

## The agreed plan, in short

The card holds the whole plan. In short: `factory/memory/` with `taste/`,
`facts/`, `rules/` and a README; design pages are part of it and stay in
place; agents write while people talk and ask before a rule; it is shared by
itself on `factory/memory` and reaches main with the next card; a public
project holds back facts and added folders until somebody says yes; no names,
addresses or keys; no private memory, and old private notes are looked
through once per computer. The full feature, as built:
[shared memory](../../docs/reference/features/everywhere/shared-memory.md), and why:
[decision 1028](../../docs/decisions/1028-one-shared-memory.md).

## Built

All of it. Where it lives:

- `packages/server/src/memory/`: what agents are given (`block.ts`,
  `agents.ts`), sharing (`sync.ts`, `merge.ts`, `folds.ts`, `screen.ts`,
  `sharing.ts`), a card's branch (`bring.ts`), old private notes
  (`private-notes.ts`), house rules (`house-rules-file.ts`).
- `packages/core/src/setup/memory.ts` (a new project),
  `packages/core/src/agents/write-guard.ts` (what a reading session may write).
- `packages/server/src/upgrade/shared-memory.ts` (migration 0.16.8).
- Tests: `packages/server/test/memory-*.test.ts`,
  `upgrade-shared-memory.test.ts`, `packages/core/test/memory-*.test.ts`.

## Tried with the real AI

Three made-up projects side by side, real Doodle
(`factory/scratch/memory-runs/run.ts`, not committed).

- What was said is kept in a fitting file: 3 of 3. One-offs nowhere: 3 of 3.
- The rule: in the first round all three wrote it before the yes. The guide
  now says to ask first even when the words already sound like a rule; in the
  second round 3 of 3 asked and wrote it only after the yes.
- A wish about buttons went into the design page: 3 of 3 in the first round,
  2 of 3 when that message came in the second (once into `taste/screens.md`,
  after a refused command). The later "about our buttons" message: 3 of 3
  into the design page, and the new wish about emails into a new file, 3 of 3.
- A first sketch in a new exploration: phone-sized with no coloured borders,
  3 of 3; visibly built on the office-order fact in 1 of 3.
- A folder and a file added by hand: the folder's words used, 3 of 3; the file
  that did not fit was not used.
- "This time with a border": drawn with one, the file unchanged, 3 of 3.
- A wish with a customer's name and company: neither in any file, 3 of 3.

## Seen in the running copy

The Doodle panel shows the memory's files
([picture](issue-1028-panel-after.png)). The server pushed `factory/memory`
to the made-up project's remote (README, rules, taste).

## Traps

- Claude Code permission rules have no negation
  ([lesson](../../docs/reference/lessons/planning/doodles-permissions.md)).
- The sync state is written while the sync runs (notes from other places), so
  a save writes only the fields it owns.
- A card's branch must merge from the memory commit it last took, not from
  main, or its own corrections are undone.
- The skills installed in this repository come from the pinned release and
  still mention `Correction:` lines; the next upgrade replaces them.

## Next

Nothing left to build.

## Feature check (2026-12-26): sent back

Demo project: explorations X-7, X-8, X-9 with the real Doodle, one Sieve run
on three made-up signals (S-0012 to S-0014), a design page
`docs/ui/buttons.md`, a `Private: competitors` folder and `facts/words.md`
added by hand. Old private notes: tried with the real AI through
`lookThroughNotes` on a made-up project and made-up notes.

### Journeys

1. **Wishes, facts, a rule and one-offs (X-7).** Kept in `taste/` and `facts/`;
   the rule only after "Yes, keep it"; one-offs and the customer's name in no
   file. Doodle never said what it remembered. A fact against the written one
   went into a new file and left `facts/customers.md` contradicting it.
   ![first answer](issue-1028-doodle-first.png)
2. **First sketch of a new exploration (X-8).** "This time" coloured border
   drawn, `taste/screens.md` unchanged. A buttons wish went into `taste/`
   (the demo had no Markdown design page then).
   ![second](issue-1028-doodle-second.png)
3. **With a design page (X-9).** The buttons wish went into the design page;
   "a computer at a desk" was flagged against the phone rule on the board and
   not written. The turn then hung on "Looking around the product" for more
   than 7 minutes; Stop did not end it, and a message sent meanwhile waited.
   ![hung](issue-1028-doodle-third.png)
4. **Sieve.** Added the group orders to `facts/customers.md` ("heard in three
   notes"), no names. ![signals](issue-1028-signals.png)
5. **Sharing.** `factory/memory` pushed to the demo's remote; the private
   folder was not on it, and its question waits for Doodle's next turn.
6. **Old private notes.** The true one carried over; the out-of-date one, the
   known one and both about a person left out; old files unchanged.

The memory's tests: 26 of 26.

### Fixed while checking

- A memory file written in the chat said "Changed the prototype's code": it
  now says "Wrote in the shared memory" (`said.tsx`, three locales).
  ![step](issue-1028-memory-step.png)
- Doodle's guide: says to say what it remembered in its reply, and to ask
  before writing against what is written and then change the old line. The
  one run after the edit (X-8) still did not say it: not proven to help.

## Fixed after the check (2026-12-26)

1. **Saying what it keeps.** The cause: Doodle wrote and asked in one go, and
   words after a quick question are dropped. Now a hook asks for the words right
   after the write, the turn's prompt reminds, and `ask` is refused once while
   something kept is unsaid. Real AI: before, 1 of 6 messages said it; after,
   6 of 6 first messages and 5 of 6 second ones (the sixth only asked and wrote
   nothing).
2. **Contradictions.** With the reminder it asked which is right in 6 of 6, the
   old line stayed until the answer, then changed where it stands (3 of 3). A
   "no" removed the line (3 of 3); a file left empty is now deleted.
3. **The hang.** Not reproduced in about 20 turns, and its cause is **not
   found**. Claude's transcript of X-9 ends 17 seconds in, with an `ask` call.
   A run that throws now ends the turn, which could not before (test).
4. **Design page step.** A write to a design page reads "Wrote in the shared
   memory".

In the page (X-7, real Doodle): it said what it kept and asked about the phone
line ([picture](issue-1028-doodle-remembers.png)), took a line back on "no"
([picture](issue-1028-doodle-takes-back.png)) and asked about a `Private:`
folder ([picture](issue-1028-doodle-private-folder.png)). No turn hung.

Not tried: Mimic reading the memory, a public project's yes, two computers
clashing, Doodle saying a carried-over line, Codex, GitHub with a protected
main.


## Later

- Main was brought in twice more; `upgrade/migrations.ts` is a list every card
  with a migration adds to, so it clashes: a candidate to split.

## Second feature check (2026-12-26): sent back

Demo project: one exploration with the real Doodle (X-7), a design page
`docs/ui/buttons.md`, a `Private: competitors` folder, `facts/night-shifts.md`
added by hand, three made-up signals, one Sieve run and two Mimic plans.
Doodle's lines about a clash and about private notes were put into the demo's
`factory/settings/memory.json` by hand, in the code's own words.

### Journeys

1. **Wishes and a fact.** "I'll remember that: …" said for each; the button
   wish went into the design page; no name in any file.
   ![first](issue-1028-round2-first.png)
2. **Stop** ended a running turn. ![stopped](issue-1028-round2-stopped.png)
3. **Against what is written.** Asked about the phone rule and about Monday
   mornings, changed the old lines only after the answer. Asked about the
   private folder; on the yes it wrote "May be shared:" and the folder was
   pushed to `factory/memory`, main unchanged.
   ![asks](issue-1028-round2-asks.png)
4. **"No, take it out."** The line went. ![no](issue-1028-round2-no.png)
5. **Sieve** added the group orders ("heard in three notes"), no names.
6. **Mimic** planned night-shift days from the fact added by hand.
   ![plan](issue-1028-round2-mimic.png)
7. **Lines for Doodle** (clash, private notes): mostly lost or said without
   the clash. ![lost](issue-1028-round2-line-two.png)

### Fixed while checking

Nothing kept. Two wording tries for the lines (and one line a turn) did not
make Doodle say them reliably and were taken out again.

## Second send-back: the lines Doodle was to say (2026-12-26)

The check found them mostly lost. Kobble now writes each into the chat itself
(`core/src/kobble/memory-note.ts` as a `memory` field of Doodle's message,
`explorations/memory-lines.ts`, `dashboard/.../memory-lines.tsx`, three
languages), and keeps it until a turn of Doodle's is answered. Tests first.

In the page (X-7, real Doodle): all four lines showed at once
([picture](issue-1028-kobble-says.png)); clash and carried-over were written
into `memory.json` by hand, the folder and the email were found by the sync.
On "yes, competitors may be shared" Doodle wrote the `May be shared:` line
([picture](issue-1028-kobble-says-yes.png)); it took the email address out by
itself. German and 390 px wide: fine
([picture](issue-1028-kobble-says-german.png),
[phone](issue-1028-kobble-says-phone.png)).


## Third feature check (2026-12-26): holds, limited

Demo project: X-7 and X-8 with the real Doodle and Expert, one Sieve run, one
Mimic plan, a Markdown design page, a `Private: competitors` folder, a
`words/` folder and `facts/night-shifts.md` added by hand, a fact naming a
persona. Old private notes: `lookThroughNotes` with the real AI on a made-up
project and made-up notes. The clash and carried-over lines were put into the
demo's `memory.json` by hand.

### Journeys

1. **The four lines** show under Doodle's answer, stay after a reload and fit
   390 px. ![lines](issue-1028-round3-lines.png)
   ![reload](issue-1028-round3-reload.png) ![phone](issue-1028-round3-phone.png)
2. **X-7:** wish into the design page and said; the name taken out; the folder
   shared on the yes; the rule asked, kept on the yes; "take it out" removed
   the line; the phone rule asked about. ![first](issue-1028-round3-first.png)
3. **X-8:** first sketch with "this time" a border, the taste file unchanged;
   "Add to trolley" from the hand-added folder; the Expert asked from the
   facts about office orders. ![sketch](issue-1028-round3-sketch.png)
   ![expert](issue-1028-round3-expert.png)
4. **Panel** lists and opens the files. ![panel](issue-1028-round3-panel.png)
5. **Sieve** added the group orders without names; **Mimic** planned a night
   shopper. ![mimic](issue-1028-round3-mimic.png)
6. Everything allowed reached `factory/memory`; main unchanged.

The memory's tests and the talk steps: 49 of 49.

### Fixed while checking

- The look through private notes wrote a note into `rules/` with nobody's yes:
  its guide now says never to (run again: it went into `facts/`).
- Its line in the chat read "I carried over one thing: …" with file names: the
  guide now asks for the thing itself (run again: a plain sentence).

## Fourth feature check (2026-12-26): main merged in

Since 60cd669a0 only main was merged in (#996, phone apps on a simulator); the one clash was a comment in `scripts/test-ports.ts`. It touches the builder turn around sessions, not the memory. 54 memory, talk and phone-tool tests and the type check passed; the page opens. Earlier verdicts stand.

## The owner's change (2026-12-26): the preference, not the words

Built: the rule in the memory's README (`core/src/setup/memory.ts`), Doodle's
and Sieve's pages and `guides/private-notes.md`. The upgrade copies Sieve's
lines word for word (it is code), so the one-time look through private notes
now also rewrites `taste/signals.md`, and runs when there are carried lines and
no note. Doodle's reminder says to read the memory with its reading tools: a
shell command naming the project is refused, and one run then gave up.

Real AI, three runs each (`factory/scratch/memory-runs/run.ts`, not committed;
its talk answers what Doodle asks):

- "everything looks the same": kept as a preference, none of the phrases, 3 of 3.
- "i dont like try it": 3 of 3 kept as "a button says what happens". With a
  small preview in the made-up page Doodle read "full screen" as the preview's
  size; with a button that already opens full screen it read the name.
- The similar wish made no second line, 3 of 3. "cut it" not kept, 3 of 3 (first
  wording: kept as a standing preference, 3 of 3). The rule after the yes, 3 of 3.
- Sieve: one fact in general words with how it is known, 3 of 3.
- Carried lines and notes: preferences, 3 of 3; runs with the first wording once
  wrote the past change itself.

Trap: auto mode refuses reading Claude Code's own session transcripts; record a
run's steps from the script instead.

## Fifth feature check (2026-12-26): the owner's change

Real Doodle in the running page, demo memory put back between runs, one Sieve
run on three new signals (S-0019 to S-0021), the look through notes with the
real AI on a made-up project (three at once, carried lines only). Explorations
X-7 to X-19 are the check's.

### Journeys

1. **Three runs of the owner's messages.** Both examples, a wish close to a
   written line, an unclear one and a rule. No second line for the similar
   wish, the rule asked and written as agreed, in all three. The unclear one:
   asked once, written twice (narrowly enough; once announced as “keep messages
   short”, which is not the sentence filed).
   ![run 1](issue-1028-pref-run1.png) ![run 3](issue-1028-pref-run3.png)
2. **“i dont like try it…”** was kept in only 2 of 5 runs: Doodle made the
   change and noted nothing. After the added reminder line, 4 of 4 valid runs.
   ![kept](issue-1028-pref-tryit-a.png)
3. **One-offs** (“cut that down”, “this time give it a border”, “smaller for
   now”, “for this one put the bread first”): none kept.
4. **German**, two messages: kept as preferences; one line still ends “which
   grates”. ![German](issue-1028-pref-german.png)
5. **“no, dont remember that”** took the line out; a fact against the phone
   rule was asked, the rule left as it was.
6. **Sieve:** one neutral line with how it is known, no names or quotes.
7. **Carried lines:** rewritten as preferences 3 of 3, the rule-like line kept.
8. **Sprocket** (handing to Doodle): “Dates are short, like 3 Dec, never a long
   timestamp: those are unreadable.”

### Fixed while checking

- `memory/agents.ts`: the reminder at each message now says that not liking
  something on a screen is worth keeping, also with the fix named.

## Later

- A line now and then still carries a word of the person's (“unreadable”,
  “grates”, the button name “Try it”).
- Bolt's correction wording in Review was not tried.

## Sixth feature check (2026-12-26): main merged in

Since e1ec862d2 only main came in (#1042, test accounts for trying). It touches
the memory in one place: Doodle's `docs/in-kobble.md`, where the clash was
settled keeping the correction rule. Earlier verdicts stand.

- Memory, upgrade and agent-rights tests 41 of 41; type check passed.
- One talk with the real Doodle: the icons wish kept as a preference, the
  outline wish added no second line, the list was drawn.
  ![drawing](issue-1028-after-main.png)
- Once, on the first message, Doodle said its connection to the board dropped
  and nothing was drawn. The next messages drew fine; cause not looked into.
