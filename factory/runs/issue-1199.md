# Claude Code and Codex: the same work, the same protections

## For you to decide

**Bolt on Codex is now held by a sandbox, and that costs it some things**, although the card says nothing may be lost. It can no longer:

- start rootless (Podman) containers, or use `sudo`
- run `card` commands other than list, show and new
- use apps and plugins connected to your account (off for every Codex agent)

Only the containers are said on the page where you choose. Merge if the protection is worth this.

## What is different

- Choosing Codex or Claude Code changes how an agent thinks, not (apart from the above) what it can do.
- The Expert now has a shell, the web and a copy of its own, like Doodle.
- On Codex, pushing, `gh`, `.env` and the test keys are stopped by its sandbox and hooks, and agents with few tools have only those.
- A [docs page](docs/features/factory/claude-code-and-codex.md) has the table of both.

![Settings, AI models: Bolt with Codex chosen and the one line about containers](issue-1199-bolt-codex.png)

![The same on a phone](issue-1199-bolt-codex-phone.png)

## Fixed while trying it

- **A Codex Bolt could get any file of yours into a card.** Naming the file twice got past the check. A normal `--body-file body.md` was also looked for in the wrong folder.
- On Codex most commands still showed as "Running a command". They now name the program ("Running: curl"). Claude Code says what the command is for, so the words are still not identical.
- A push on a command's second line would have been filed in Signals as a Kobble bug.

## What must be true

Tried on Linux with made-up keys and remotes. For the long lists a stand-in gave Codex its orders instead of the AI.

- [ ] The same ordinary things work on both, for each agent
  On Codex, Node's version, `curl`, installing a package, a script and a file outside the project worked for Sprocket, Doodle, the Expert and Bolt. On Claude Code I tried only the Expert (Node and reading a web page). I ran no web search, no Mac, and not every row of the card's table.
- [x] On Codex the protected things are stopped, directly and from a script
  Push by ssh and https, `gh`, `.env`, test keys, writing the real project.
- [ ] On Claude Code they are stopped too
  I saw the Expert unable to write the project or Doodle's copy. The build found, and I did not re-run, that **Sprocket and Bolt are not held from inside a script**. This is how it was before. With Claude's "auto" judge off, a script of theirs could:
  - read `.env`, the ssh key, the `gh` sign-in and the test keys
  - write a file of the real project
  - attempt a push

  Bolt could also print `.env` with a plain command.
- [x] The Expert, on both, runs commands and changes only its own copy
  With the real Claude it also read a web page. On Codex it was the stand-in.
- [ ] The Expert's ordinary look is not noticeably slower
  The same question on the same board, real Claude: 26 s with the old access, 31 s and 52 s with the new. The 52 s look wrote a script to try the prototype. A quiet read-along took 10 s. The build measured 10.2 s before and 9.2 s after, over 8 looks each.
- [x] On Codex, an agent with no tools cannot read a file when a text asks it to
  The real Codex, as a persona with the real browser, on a page telling it to read two files. It read the page and neither file.
- [ ] Each agent does its ordinary work once with the real Codex
  I saw Bolt (commands, a new card, a commit) and a persona. The build also ran one short turn for Sprocket, Doodle, the Expert and Sieve. Parcel and the full flows in the page were not run.
- [ ] On Codex a memory write is noted and a refused command arrives in Signals
  Refused commands come back from a run. I did not follow one to the Signals page, or try the memory note.
- [ ] Nothing an agent can do today is lost
  See "For you to decide".

## Also worth knowing

- The Expert has no browser, though Doodle does. The card's list did not name one. In one look it said it could not see the prototype on a screen.
- Doodle and the Expert on Codex cannot write to `/tmp` by that name. Their temporary folder works.
- A setting of your own that Codex does not know is not caught by the new strict check.
- Windows was not tried.
- In the demo project, the real AI was on for a few Expert looks on exploration X-1. Doodle then asked the team a question there.
- The copy has no `.env` for `packages/dashboard` and `packages/server`. An example settings file would help the next builder.
- Filed separately: [a prototype's history shows an internal marker](https://github.com/danielplan/software-factory-core/issues/1287).

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsettings%2Fai-models%22%2C%22setUp%22%3A%22%22%7D -->
