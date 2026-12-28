# Agents can do their everyday steps without being refused

The factory's agents are no longer stopped at everyday steps inside their own copy. Long waits, sending code out and removing database containers stay refused, and the refusal says what to do instead. No screen of Kobble's page changes.

- [x] Writing a script, chaining commands, listing packages, running and committing a test, and stopping a program the agent started all go through
  Tried in a real Claude session with the new settings: each ran, none was refused.
- [x] Restarting the checked product goes through
  Tried in a real session against this copy's server: "The replacement is ready."
- [x] Pauses of up to 10 seconds run, longer ones are refused, also when a loop or a chain adds up to longer
  In the real session a 3-second loop ran and `sleep 45` was refused with what to do instead.
- [x] Kobble starts a test database for the agent and removes it afterwards
  Tried with real Docker: an agent got a PostgreSQL database, and it was gone when the step ended. One left behind by a process that ended without cleaning up was removed by the clean-up.
- [x] Only databases Kobble marked are ever removed
  Tested with a pretend Docker that also held an unmarked database and one from another computer.
- [x] Without a test database, the card's page says the database part was not tested
  Kobble writes the line itself, and the agent's later notes keep it. Tested, not seen on a real card.

## What to know

- **Refused now that ran before:** commands that start, stop or remove database containers, including `docker rm`, `docker stop`, any `docker compose up` or `down`, and `npm run db:start`.
- **A test database needs** Docker and a compose file that names an official PostgreSQL, MySQL, MariaDB or MongoDB image. Otherwise Kobble says it can't tell and starts none.
- **Nothing to do for companies** when they upgrade.

## What I'm unsure about

- Claude Code's permission check is a model deciding each time. The steps went through in my tries, but I can't prove it never refuses one of them.
- The pause and container rules read the command's text. A script file that waits or removes a container is not caught.
- Codex sessions get the test database tool, but not the pause and container rules.
- Doodle's prototype copy gets the same settings. I did not try it in a real Doodle session.
- I did not run a whole card through the factory with these changes.
