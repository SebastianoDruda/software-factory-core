# Doodle works in its copy like any coding agent

Doodle now runs any command, installs, writes scripts, starts servers, waits for long work and uses the internet, on Claude Code and on Codex. Nothing is judged or refused by how it is written. Its guide tells it to find out by trying before it asks, and to show what it found.

With the real AI, asked why a made-up nightly report was slow, it checked how busy the computer was, timed the script itself and drew where the time goes:

![Doodle's card: 4.9 of 5.5 seconds spent waiting for names](issue-1198-slow.png)

A question a sentence answers got a sentence and no card:

![Doodle answers which Node version is installed, with no card](issue-1198-sentence.png)

## Tried for real

- [x] Claude Code and Codex: a pipe with a chain, a heredoc script, a package listing, the log and tags, a background server, a 200-second wait, a web search, a public page, installing a package, `curl`
- [x] Blocked on both, also from inside a script: changing the project's files, branches or history, reading the project's `.env` and the test keys, pushing over the network, signing in to GitHub, and the app reaching outside
    Claude Code would not run a script that tries forbidden things, so I ran it through the same shell Kobble gives it. Codex's was run inside Codex's own sandbox.
- [x] An ordinary idea ("order the same as last time") took under two minutes and measured nothing
- [x] Lint, types, format, the docs checks and the tests near the change (343, plus the merge and persona ones)
- [ ] The full test run: it is longer than one command may take here
- [ ] macOS: its sandbox profile is written but was never run
- [ ] Doodle on Codex inside the app: Codex was tried through the same code the app uses, not from the page

## How the four protections hold

The computer holds them now (`bubblewrap` on Linux, `sandbox-exec` on macOS, Codex's own profile), instead of rules on a command's words.

**What still gets through from inside a script** (none of this is newly possible):

- A program that isn't Node, or a script started with `NODE_OPTIONS=`, can reach outside. That is how Doodle's own scripts get the internet.
- `.env` files of *other* projects, and keys kept elsewhere or in the environment, can be read.
- On Claude Code, a push to a repository that is a plain folder on this computer.
- Other cards' build copies can have their files changed (their branches can't).
- Anything that works outside the shell, such as Docker.

## Please check

- **Windows, and Linux without `bubblewrap`, stay as before.** Nothing there can keep the real project safe once commands run freely, so I didn't give the freedom there. On Linux, installing `bubblewrap` turns it on; a company has to do nothing else. If Windows should get the freedom anyway, with weaker protection, that is a small change.
- Git can print `Unable to create … packed-refs.lock` after a commit in a copy. The commit is made all the same.
- While testing, one of my probes listed the name of a file in the real test-keys folder (not its contents). That showed a gap, which is now closed.
- In the demo project I added `scripts/nightly-report.mjs` and three explorations (X-7 to X-9). The real AI is switched off again.
