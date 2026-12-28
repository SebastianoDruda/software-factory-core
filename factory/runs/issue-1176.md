# Long work shows what is going on

An interview's row now looks like Sieve's. It says what happens now, moves, and fills a thin line: gigabytes of the model download, or minutes of the recording. When how far it is isn't known, it shows a turning sign and the time so far. A long recording is no longer cut off after an hour.

![A real 32-minute recording being transcribed](issue-1176-transcribing.png)
![The same on a phone, with reduced motion](issue-1176-phone.png)
![The states in German on a phone (made-up data)](issue-1176-states-de.png)
![The states in Italian (made-up data)](issue-1176-states-it.png)

## Checked

- [x] A real 32-minute recording (the computer's voice) through the real Whisper in the app: the minutes moved on, also after the page was loaded again, and it was written down to the end
    On that run Sieve's reading failed afterwards; see the next line.
- [x] After bringing in the latest `main`: a short recording (the computer's voice) went through the real Whisper and then the real Sieve to the end, in the demo project on the built page
    The demo project's made-up board stood in for GitHub.
- [x] A run that keeps getting on is never stopped, and a hung one is stopped and says why
    Tried with a stand-in program, a short clock and a mocked clock of three hours.
- [x] English, German and Italian, desktop and phone, and standing still with reduced motion
    The download, "sound" and missing-Whisper rows were shown with made-up data put into the page.
- [x] The failed demo tests are fixed, and 26 test files around what changed pass (179 tests)
    One run of those files had a demo test run past its two-minute limit on a busy computer; it passed alone and in the next run.
- [x] The check of the built page passes on this computer
    As you agreed, it now uses a generated tone in place of this computer's microphone. It still fails if the page gets no sound from it; opening the real microphone is no longer part of the check.
- [ ] A real model download (the model was already on this computer), and a real run on Linux or Windows
- [ ] A long recording of people talking

## What else changed

- A recording is stopped only when ffmpeg, Whisper or the download said nothing for **30 minutes**. Kobble's log says when that happens.
- Whisper now runs without `-nt`, because it needs the times to say how far it is. On the test recording it also lost fewer words (6,159 instead of 5,528), in the same time.
- A recording that was being worked on when Kobble restarted now says so, instead of looking busy for ever. It is still not picked up again.
- Two recordings added while the model is missing now share one download.
- Without Whisper or ffmpeg, the row says what to do on this computer's system.
- Also moving now: the "Checking…" button when connecting a board, and a prototype's "Testing…" dot.
- A fault beside this card, which made all tests fail here: `demo:case` refused a demo in a folder reached through a link (on macOS, the temporary folder). It now accepts it.
- `main` now has the same fix for the check of the built page and newer Chrome, so this card's copy of it is gone.
- Learned: longer work moves, says what it does now and how far it is; never a still line (written into the UI docs).

## Still shows only still words, left as it is

- "Reading the numbers…" and "Reading what is ready…" on Home.
- "I'm reading your project…" under the first setup step.
- Sieve's own failure messages are still in English in every language.
