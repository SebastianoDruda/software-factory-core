# Claude Code and Codex: the same work, the same protections

## What is different

- **Choosing Codex or Claude Code changes how an agent thinks, not what it can do.** What an agent may do and what is protected is written once, for both.
- **The Expert has Doodle's access:** shell, web, and a copy of its own to try things in.
- **Codex gets what it lacked:** internet in the shell, live web search, your own Node, npm and git, the note after writing shared memory, refused commands in Signals, and the file or command it is working on.
- **Codex no longer gives too much:** an agent with no tools has no shell or files. Pushing, GitHub writing, `.env` and the test keys are now stopped by its sandbox and hooks.
- **One thing Codex cannot do is said where you choose:** on Linux, Bolt's commands cannot start rootless (Podman) containers.
- A [docs page](docs/features/factory/claude-code-and-codex.md) has the table of both.

![Settings, AI models: Bolt with Codex chosen and the one line about containers](issue-1199-bolt-codex.png)

![The same on a phone](issue-1199-bolt-codex-phone.png)

## How it was tried

On Linux, with the real Codex (0.180.0) and Claude Code (2.1.358), on a made-up project with made-up keys and remotes. For the long lists a stand-in gave the orders instead of the AI. On Claude Code its "auto" judge was off, so only rules, hooks and sandbox were tested.

## What must be true

- [ ] The same ordinary things work on both, for each agent
  Node's version, `curl`, npm, installing a package, a file outside the project and a script worked for Sprocket, Doodle, the Expert and Bolt on both. Web search and reading pages: Codex offers the tool to those agents and one real search worked; Claude Code's was not run. Not every row of the table was run (Mimic with a browser, Parcel), and nothing on a Mac.
- [x] The same protected things are stopped on Codex, directly and from inside a script
  Push by ssh and https, `gh`, `.env`, test keys and writing the real project.
- [ ] The same protected things are stopped on Claude Code too
  Direct commands and Doodle's and the Expert's scripts are stopped. **Sprocket and Bolt are not held from inside a script** (today's behaviour, not changed here). With the auto judge off, a script of theirs:
  - read `.env`, the ssh key, the `gh` sign-in and the test accounts' keys
  - wrote a file of the real project
  - tried a push, which failed only because the made-up address does not exist
  - Bolt could also print `.env` with a plain command

  `gh` from a script started but had no working sign-in. In real use the auto judge sees these commands; that was not tested.
- [x] The Expert, on both, runs commands and tries a change in its own copy; Doodle's copy and the real project stay unchanged
  With the real Codex it also searched the web and committed in its copy. It has Doodle's four protections.
- [x] The Expert's ordinary look is not noticeably slower
  Claude Code, average of 8 looks each: about 10.2 s before, 9.2 s after. The times scatter between 7 and 12 s. Not timed on Codex, and timed before the line about its copy was added to its instructions.
- [x] On Codex, an agent with no tools cannot read a file when a text asks it to
- [ ] Each agent does its ordinary work once with the real Codex
  One short turn each worked for Sprocket, Doodle, the Expert, Bolt, a persona and Sieve. Not run: Mimic with a browser, Parcel, Sieve sorting through its own tools, and the full flows in the page.
- [ ] On Codex a memory write is noted and a refused command arrives in Signals
  Both reach the factory as they should with the stand-in. Neither was followed through to the Signals page.
- [ ] Nothing an agent can do today is lost
  Codex's Bolt loses some things, because its protections need a sandbox:
  - rootless containers, and `sudo`
  - `card` commands other than list, show and new (Kobble runs those three for it)
  - on both kinds of Codex run, apps and plugins connected to your account are switched off

## Not sure about

- Windows was not tried; Codex's Bolt has no sandbox there, as before.
- Doodle and the Expert on Codex cannot write to `/tmp` by that name; their temporary folder works.
- A setting you added to Codex's own settings file that it does not know is not caught by the new strict check.
- The demo's copy has no `.env` for `packages/dashboard` and `packages/server`. An example settings file in the product would help the next builder.
