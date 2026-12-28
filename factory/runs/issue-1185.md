# An agent can wait for an app to reload, and see what the app wrote

**What is different**

- An agent can pause for up to 30 seconds without naming what it waits for. A longer pause is cut to 30. A typed `sleep` is still refused.
- An agent waiting for an app where nothing is running is told after 1 minute that it may still be starting. An app that is only slow to answer is still waited for.
- An agent can read at any time the last lines of the apps the factory started for its step. The same lines come with a wait that gives up.

There is no screen to look at: these are tools only the agents use. A company has nothing to do.

- [x] A pause asked for 45 seconds ended after 30, through the real tool server
- [x] A wait on an address with nothing there ended after 60 seconds, with the app's lines
- [x] A wait on this copy's running page answered at once
- [x] An app that cuts the connection is not reported as missing (test)
- [x] What a started product wrote can be read, also after it stopped (test)
- [x] Nearby tests, types and lint pass
- [ ] No real agent session used the new tools yet
  The factory running this step is the older one. In the real-time run the app's lines were made up.

**To know**

- An app that writes more than 15 lines is shown shortened (the first 5 and the last 10 of the 40 the factory keeps), as when a start fails.
- A restarted app shows only what it wrote since the restart.
- Apps the factory did not start have no lines.
- This copy has no `packages/server/.env` or `packages/dashboard/.env`; nothing needed them. An example settings file for each product would help.
