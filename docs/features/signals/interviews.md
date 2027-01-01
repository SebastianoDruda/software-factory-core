# Interviews

[Knowledge base](../../index.md) · [Features](../index.md)

**Type:** Reference · Answers: how does an interview put into Signals become signals, and where do its recording and words stay?

## What it does

An interview is raw material: a conversation with a person about the product,
as audio, a video call, a document or pasted text. The team puts it in with
**Add** on the Signals page ([signals](signals.md)); [Sieve](sieve.md) reads
what was said and takes out each separate thing the person saw, did, missed,
wished for or found hard, word for word, as signals of their own, which go on
like any other ([decision 0086](../../decisions/0086-one-page-per-stage.md)).

- **Text and documents** (`.txt`, `.md`, `.vtt`, `.srt`, `.docx`, `.pdf`) are
  read directly: a Word document's paragraphs, a PDF with `pdftotext`.
- **Audio and video** are written down on this computer with **Whisper**
  (whisper.cpp), never by a hosted service. ffmpeg pulls the sound out of a
  video. The factory installs what is needed (setup can install ffmpeg and
  whisper-cpp) and downloads the model **large-v3-turbo** (about 1.6 GB) once,
  the first time a recording is added, to `~/.software-factory/models`
  (`SOFTWARE_FACTORY_MODELS` changes the place).

Whisper is run with `-mc 0`: it is not given the earlier text as a hint for the
next stretch. By default one repeat ("Yeah. Yeah.") feeds itself and a long
recording loses much of its rest (a 47-minute walk-through came out as 3,187
words; with `-mc 0` it is 6,749, in about 4 minutes on an M-series Mac).

The work runs in the background. Each interview has a row at the top of the
list, like Sieve's own, that says what happens now and how far it is:

| Step                  | What the row shows                                   |
| --------------------- | ---------------------------------------------------- |
| Model download (once) | gigabytes there, of the whole, and a line that fills |
| Pulling the sound out | the time so far                                      |
| Writing it down       | minutes of the recording done, of all, and the line  |
| Sieve reading it      | the time so far                                      |

The minutes come from the stretches Whisper prints with their times as it
writes them, and the recording's length. A long recording is written down to
its end: ffmpeg, Whisper and the download are stopped only when they have
said nothing for 30 minutes (`watched-run.ts`), never for how long they take.

An interview that could not be read says why, in the page's language (for
example that Whisper is not installed, with how to get it on this computer's
system). A damaged recording, one with no sound, or a failing Whisper says so
in words; what the program complained is kept on the interview, not shown.
One that was being worked on when Kobble stopped says so; it is not
picked up again. A failed one has an X that removes it, after asking once:
Kobble's record, its copy of the file and its words are deleted, the person's
own file is not touched, and signals already taken out of it stay. A new one
never gets the number a signal still names. When Sieve found nothing about the product, the interview
says so.

## What Sieve makes of it

Taking the things out is part of Sieve's one run (`take out a signal`; how, in
`packages/skills/sieve/docs/interviews.md`). The tool refuses words that are
not in the text (spaces and line breaks aside). Each becomes a signal from the
source `interview` that names the interview. **Stop** leaves an unread
interview waiting with the rest; a later round takes it ([by itself](sieve-by-itself.md)).
A later round also takes a text Sieve failed on: the row stays failed, with its
reason, until a round has ended well.

A card made from an interview's signals carries Sieve's summary and says it
is from an interview. It never carries the person's name or words, nor the
interview's title (`card-words.ts`).

## Where it stays

The interview, its file and its transcript are kept on this computer under
`kobble/signals/interviews/`, which the factory's `.gitignore` already names
with the signals. Nothing is sent to a hosted transcription service; Sieve
reads the transcript with the team's own Claude Code like every other kobold.

## Where it lives

`packages/server/src/extensions/signals/`: `interviews.ts` (the work),
`transcribe.ts` (ffmpeg and Whisper), `watched-run.ts`, `documents.ts`;
the record in `packages/core/src/kobble/interview.ts`; the Add popup in
`packages/dashboard/src/extensions/signals/add-interview.tsx`.

## Checked and not checked

Checked by tests: text becoming signals that name the interview, audio
transcribed with a failure said on the interview, Whisper run with stand-in
tools (the model downloaded once, `-mc 0` passed), documents and what a round does with them
(`interviews.test.ts`), how far it is and what is stopped as hung
(`transcribe.test.ts`), and a card carrying only the summary
(`interview-card.test.ts`). Not checked: a long recording of people talking
with the real Whisper model, how well Sieve reads a real interview, and a screenshot as an
interview (not built).
