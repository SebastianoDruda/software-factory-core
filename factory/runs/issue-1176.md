# Long work shows what is going on

An interview's row now moves and says what happens: the model download in gigabytes, or the minutes of the recording written down, with a thin line that fills. While Sieve reads it, it shows a turning sign and the time so far. A long recording is no longer cut off after an hour.

![A real recording being written down](issue-1176-transcribing.png)
![Sieve reading it: the time so far, above Sieve's own row](issue-1176-reading.png)
![On a phone, with reduced motion](issue-1176-phone.png)
![The rows that failed, in German on a phone, all real](issue-1176-failed-de.png)
![The download and the missing-Whisper rows, in German (made-up data)](issue-1176-states-de.png)

## Tried in this round

- [x] A real recording of 4½ minutes (the computer's voice) through the real Whisper: the minutes moved from 0 to 4, also after reloading, then Sieve read it to the end
    I pressed "Add" twice and got one row. The demo project's made-up board stood in for GitHub.
- [x] Kobble restarted while a recording was being written down: the row says so and asks to add it again, instead of looking busy for ever
- [x] A damaged file and a silent one say what is wrong
- [x] English, German and Italian, desktop and phone; with reduced motion the row stands still and reads the same
- [x] A run that keeps getting on is never stopped, and a hung one is stopped and says why
    Seen in the tests only (a stand-in program and a short clock), not in the app.
- [ ] A real model download (the model was already on this computer), and a computer without Whisper
    Those rows were only shown with made-up data.
- [ ] A long recording of people talking, and a run on a Mac or Windows

## Fixed while trying

A damaged recording filled the row with a screenful of ffmpeg's technical list. It now says "No sound could be read from this file…", and a failing Whisper or download gets plain words too. The technical detail is kept in the saved interview.

## What else changed

- A recording is stopped only when ffmpeg, Whisper or the download said nothing for **30 minutes**. Kobble's log says when that happens.
- Whisper now writes with times, which is how Kobble knows how far it is.
- Two recordings added while the model is missing share one download.
- Also moving now: the "Checking…" button when connecting a board, and a prototype's "Testing…" dot.
- The check of the built page uses a generated tone instead of the microphone, as you agreed.
- A fault beside this card: `demo:case` refused a demo in a folder reached through a link. It now accepts it.

## Left as it is

- A failed recording's row can't be removed, so such rows pile up. This was so before; it is now card #1281.
- "Reading the numbers…" and "Reading what is ready…" on Home, and "I'm reading your project…" in the first setup step, still stand still.
- Sieve's own failure messages are still in English in every language.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
