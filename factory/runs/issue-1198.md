# Doodle works in its copy like any coding agent

On Linux, Doodle now runs any command, installs, writes scripts, starts servers, waits for long work and uses the internet, on Claude Code and on Codex. Nothing is judged or refused by how it is written. Its guide tells it to find out by trying before it asks, and to show what it found.

**Fixed since the last try:** Doodle could switch its own protections off by rewriting a script in `/tmp`. Its shell now only reads the computer, and writes its own places, with a `/tmp` and caches of its own. The sockets to your system manager, keyring, SSH agent and Docker are gone.

With the real AI, asked why a made-up nightly report was slow, it timed the script, tried a fix and drew both:

![Doodle's card: 5 of about 8 seconds spent looking up customers, under 1 second with the fix](issue-1198-slow.png)

A question a sentence answers got a sentence and no card (this picture is from before the fix; asked again after it, the same answer came):

![Doodle answers which Node version is installed, with no card](issue-1198-sentence.png)

## Tried for real

- [x] Claude Code: a pipe with a chain, a heredoc, `cd`, a background server, a two-minute wait, a public page, installing with `npm` and `pip`, `npx`
- [x] Codex: the same kinds of work, run inside Codex's own sandbox
- [ ] Codex's own model, since the last fix
    Its usage limit was still reached. Before the fix it did all of this, with a web search.
- [x] Refused on both, from inside a script: changing the project, its branches or history; rewriting or moving what holds the limits; writing to your home folder; reading `.env`, test keys and tokens; pushing; `gh`; the SSH agent; `systemctl`; Docker; the app reaching outside
- [x] Doodle in the app with the real AI (Claude): the slow command and the one-sentence question
- [x] After bringing in the latest main: lint, types, format, unused code, the check that docs follow the code, and the tests near the change (99 pass)
- [ ] The full test run: the factory runs it next
- [ ] macOS

## What still gets through

- **The network is shared**, so Doodle reaches what listens on this computer, Kobble's own buttons among it ([#1221](https://github.com/danielplan/software-factory-core/issues/1221)). On Codex this is new: its shell had no network before.
- **Code it writes in its copy runs outside the sandbox** when Kobble starts or commits the copy, as before this card ([#1222](https://github.com/danielplan/software-factory-core/issues/1222)).
- A program that isn't Node, or a script started with `NODE_OPTIONS=`, can reach outside. That is how Doodle's own scripts get the internet.
- `.env` files of other projects, and keys kept elsewhere or in the environment, can be read.
- On Claude Code, a push to a repository that is a plain folder inside Doodle's own places.

## Please check

- **Only Linux gets the freedom.** On macOS, Windows, and Linux without `bubblewrap`, Doodle works as before. A macOS sandbox written earlier was never run and had no answer to ways out of it, so it was taken out. It needs a Mac to build and try.
- Doodle can no longer use Docker, open windows on your desktop, or install programs for the whole computer.
- Git can print `Unable to create … packed-refs.lock` after a commit in a copy. The commit is made all the same.
- While testing earlier, one probe listed the name of a file in the real test-keys folder, not its contents. That gap is closed.
- The demo project was rebuilt on restart. The slow script was added to it again and the real AI switched off.
