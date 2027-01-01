# By itself: sorting and planning

[Knowledge base](../../index.md) · [Features](../index.md) · [Sieve](sieve.md)

**Type:** Reference · Answers: when does Sieve start by itself, what does Doodle plan, what may go to Bolt without a person, and what does a plan look like?

## When it starts

Ten minutes after the last new signal, or on **Start now**; also while Bolt
builds (only trying out a bug waits for Bolt; while bugs only wait, the row on
top says how many, and Sieve rests). A big pile takes several rounds
of at most 20 minutes, and what is sorted is kept. At the AI's usage limit
everything stops, keeps what is done and goes on after the reset. **Stop**
ends what is at work and takes the waiting bugs out of the line, also the
try-outs somebody asked for by hand; none of them is held back for a person.
Switching Sort and plan off, and the usage limit, take back only the try-outs
Signals asked for itself.

## Two switches, per computer for the project

- **Sort and plan** (on at first): Sieve sorts, tries clear bugs, Doodle plans.
- **Fix clear bugs** (off at first, and off while the first is off): a bug
  goes to Bolt by itself when Doodle's plan for it is clear. Off, it is still
  planned and waits for a tap.

## Where a signal goes

| Way                            | What happens                                |
| ------------------------------ | ------------------------------------------- |
| Known already                  | Joins its ticket, or put away with a reason |
| Breaks something agreed        | Sieve tries it, then Doodle plans the fix   |
| Small, with one obvious answer | Doodle plans it                             |
| Open                           | Doodle draws ways, or asks before exploring |

When unsure, the more careful way. A clear bug Sieve did not see is not
planned and waits for a person; one it could not try is planned. A planned
wish waits for a tap; a planned bug goes by the rule below. At most five
planned wishes wait; the next is planned when one leaves. Of the open ones,
Doodle prepares three at a time.

## What may leave without a person

Decided in code (`rules.ts`), never in a team's text
([decision 1327](../../decisions/1327-a-clear-plan-sends-a-bug.md)). A bug goes
by itself when the switch is on, Doodle planned it without a question and did
not say it is to be explored, the plan knows the cause or says how Bolt can
check its guess, the fix belongs to this project, and the ticket's words have
not changed since (changed, it is planned again first). Sieve's "clear" or
"small" makes no difference, and Sieve need not have seen it: then the card
tells Bolt to make it happen first, and to stop if it can't.

It waits for a person when:

- it is a wish or feedback;
- Doodle asks, or asked, a question, drew ways to pick from, or it is to be
  explored;
- Sieve tried it and did not see it, or is trying it now;
- a person edited or moved the ticket, took it back, dropped its plan, or it
  is held;
- the fix belongs somewhere else;
- somebody outside the team wrote an issue it came from, or who wrote it
  cannot be told. The team is the account signed in on this computer and
  whoever may write to the repository, as the code host says (`authors.ts`),
  never as an issue says;
- it came only from what users of the product said or did, and Sieve has not
  seen it happen.

Where the ticket does not already show it, the plan says why in one line. A
plan made before Kobble asked how sure it is sends nothing: with the switch on,
the bug is planned once more.

## The plan

Doodle plans in one read-only run (`plan-run.ts`, the guide
`packages/skills/guides/plan-ahead.md`). A wish: **Product**, **Tech**,
**UI/UX**. A bug: **What goes wrong**, **Why**, **The fix**, **Where else it
helps**, **How we know it's fixed**, and beside them how sure the cause is
(known, a guess with a check, not known) and whether the fix belongs to this
project. With it a few lines and, where there is
something to draw, a sketch of the product's own screen, shown in a frame that
runs nothing and reaches nothing. No names, and nothing anybody said word for
word: the board may be public.

Where only the team can decide, the ticket asks a few quick questions with
answers to tap and room for own words; tapping an answer given goes back to it.
More than four means it is to be explored. When Doodle draws ways to pick from,
or opens with a question instead of a plan, is in
[what waits for you](ways-to-pick.md).

## Saying no to a plan

- **× on the plan** asks what was wrong, then drops only the plan: the ticket
  is ordinary again, with **Bring the plan back**. It is not planned again by
  itself.
- **Dismiss** asks why, then drops the whole idea.

Doodle writes one neutral sentence about what it learnt into the shared memory
(about looks: onto that part's design page), shown as a line to take back.

## Several computers

Each sorts its own interviews and notes. For an issue on the board, the first
computer to take it sorts it, as Bolt's cards are taken.
