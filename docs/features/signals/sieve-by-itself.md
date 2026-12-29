# By itself: sorting and planning

[Knowledge base](../../index.md) · [Features](../index.md) · [Sieve](sieve.md)

**Type:** Reference · Answers: when does Sieve start by itself, what does Doodle plan, what may go to Bolt without a person, and what does a plan look like?

## When it starts

Ten minutes after the last new signal, or on **Start now**; also while Bolt
builds (only trying out a bug waits for Bolt; while bugs only wait, the row on
top says how many, and Sieve rests). A big pile takes several rounds
of at most 20 minutes, and what is sorted is kept. At the AI's usage limit
everything stops, keeps what is done and goes on after the reset. **Stop**
ends what is at work.

## Two switches, per computer for the project

- **Sort and plan** (on at first): Sieve sorts, tries clear bugs, Doodle plans.
- **Fix clear bugs** (off at first, and off while the first is off): a clear
  bug goes to Bolt by itself. Off, it is still planned and waits for a tap.

## Where a signal goes

| Way                            | What happens                                |
| ------------------------------ | ------------------------------------------- |
| Known already                  | Joins its ticket, or put away with a reason |
| Breaks something agreed        | Sieve tries it; seen, Doodle plans the fix  |
| Small, with one obvious answer | Doodle plans it; it waits for a tap         |
| Really open                    | Explore with Doodle                         |

When unsure, the more careful way. A bug Sieve did not see waits for a person.
At most five planned wishes wait; the next is planned when one leaves.

## What may leave without a person

Decided in code (`rules.ts`), never in a team's text: the switch is on, the
way is clear, Sieve saw it happen, the plan needed no questions, the words have
not changed since, and no person had a hand in the ticket. An issue somebody
else wrote never goes by itself.

## The plan

Doodle plans in one read-only run (`plan-run.ts`, the guide
`packages/skills/guides/plan-ahead.md`). A wish: **Product**, **Tech**,
**UI/UX**. A bug: **What goes wrong**, **Why**, **The fix**, **Where else it
helps**, **How we know it's fixed**. With it a few lines and, where there is
something to draw, a sketch of the product's own screen, shown in a frame that
runs nothing and reaches nothing. No names, and nothing anybody said word for
word: the board may be public.

Where only the team can decide, the ticket asks a few quick questions with
answers to tap and room for own words; tapping an answer given goes back to it.
More than four means it is to be explored.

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
