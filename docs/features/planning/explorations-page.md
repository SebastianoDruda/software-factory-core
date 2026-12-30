# The Planning page

[Knowledge base](../../index.md) · [Features](../index.md)

**Type:** Reference · Answers: how does an idea start on the Planning page, what does the page list, and what became of the Waiting and Later lists?

## Where an idea starts

The page (`/planning`) begins with a box, **What do you want to plan?**: write,
add pictures or talk, and send. Only then is the exploration made, and its own
page opens with those words in the chat and Doodle answering
(`POST /api/kobble/explorations/begin`, `beginning.ts`; sent again unchanged, it
is one idea; with other words or pictures, it is a new one).
When sending fails, the words stay in the box with the reason under it.
**New idea** on Home, and Sprocket asked for a new exploration without saying
what about (`new_exploration`), open the page with the cursor in the box
(`/planning?idea`).

The first words are the exploration's title until Doodle names it in plain
words that say what will be different. One begun with only a picture or by
voice says **Not named yet** until then. A voice call needs an exploration to
talk in: it is made when the call starts, and taken away when the call ends
without a word.

**An empty one**, in which nobody said or added anything, is in no list and is
removed when the factory next starts, with a line in Kobble's log
([the log](../../built/kobble-log.md)). One with any message, picture, idea,
signal or card is never touched.

## What it lists

Only **open** boards, a small card each
([decision 0086](../../decisions/0086-one-page-per-stage.md)): there is no
Waiting list and no Later. A card is one picture on the board's dotted ground,
the title and one grey line: what Doodle does now, that it has a question, or
how far the idea is. Below them one quiet line counts what was handed off or
dropped, and opens. With nothing open, that line is all there is under the
box.

A project that never explored anything shows the
[empty page](../../design/patterns/empty.md) under the box instead: what an
exploration gets you, and **Explore a signal** quietly below. The box is what
begins, so it has no dark button. While the list loads, or when it cannot be
read, neither shows.

**The picture** is the live picture of its prototype when it has one (the
server photographs the running prototype's opening page each time it changes;
the picture is a file on this computer, `card-picture.ts`). Until then it is a
small drawing: when Doodle names an idea it says what the drawing shows, and a
turn of its own draws it beside the talk, so it never holds up an answer
(`idea-picture.ts`, the style in the skills' `doodle/picture.md`; a team's own
`factory/doodle/picture.md` wins). It is kept as `idea-picture.svg` in the
exploration's folder and drawn again only when the idea becomes another one.
Without one, or when drawing failed, the card shows a quiet icon and Doodle's
next answer tries again. It is shown as an image, which runs no script and
loads nothing, and a drawing that names either is not kept.

A side idea Doodle parks (`add_exploration`) becomes a signal, a note on the
Signals page, not an exploration that waits. Explorations left waiting or kept
for later by an earlier version are moved on once, when the factory next
starts: a waiting one becomes a signal again, one kept for later is handed off
as a Planned card (`old-states.ts`; the upgrade says how many).
