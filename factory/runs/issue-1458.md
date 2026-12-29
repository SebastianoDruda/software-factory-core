# #1458 A wait now reads the agent's own page

**What is different:** `wait_for` picks one browser connection when it starts, the one that last used a browser tool, and keeps it until it ends. A connection that has ended is forgotten. If that page is lost, the wait ends and says why.

## Made to happen first

Before any change, with the real Playwright browser and the real `wait_for` tool from this copy. A script acted as the agent and opened, used and ended a second connection during a wait.

- **Waiting for words:** ended with "the browser says: it answered 404: Session not found". The agent's page was open and showed the words.
- **Waiting for words to go:** said "It happened after 3 s", reading the other page. The agent's page still showed the words.

After the fix, the same script ends both waits with the agent's own page. It ran the copy's code directly, not through a card built in the demo project.

## How many connections each program opens

One each, so neither causes this today in a session like this: open a page, wait, click, take a snapshot.

- Claude Code 2.1.358 (Haiku): 1
- Codex 0.180.0 (gpt-6.2-sol): 1

Subagents inside a session were not counted. The earlier card with the same message is **not explained** by this.

## Checks

- [x] A wait keeps the agent's page while a second connection uses the browser and closes
- [x] A connection that only opens is never read
- [x] A closed connection is not picked again
- [x] When the agent's own connection ends, the wait says so and does not switch
- [x] After a browser restart, the old wait ends and the next one reads the new page
    The five tests above fail on the old code and pass now.
- [x] With real Claude Code and Codex, a wait finds the words on their page after the fix
- [x] Lint, types and the near tests pass

## What is left as a limit

- A second connection that uses the browser just before a wait begins, and stays open, is the one read. The check did not show this in real work.
- As in the plan, nothing for a company to do.
