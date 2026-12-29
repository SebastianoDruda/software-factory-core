# A missing Codex program: Kobble does not end here, but the answer is wrong

Nothing in the product is changed yet. You asked for the fault to be made to happen first, and the part in the card's title did not happen in the running product.

**What I did:** chose Codex for Sprocket and Doodle, took the program away, then wrote to each. To point the product at a program I could remove, I changed one line of the demo's start script for this test and put it back afterwards.

![Doodle's chat tells the person to update Codex, although Codex is not there](issue-1334-before-doodle.png)

![Sprocket's chat shows the question and nothing else](issue-1334-before.png)

- [!] With Codex gone, a kobold says why it cannot answer
    Doodle says "update Codex … (Codex app-server exited (-2))". Sprocket shows nothing, which is card #1338.
- [x] With Codex gone, Kobble keeps running
    It stayed up in both chats.

**Outside the running product**, in a small process without Kobble's catch-all:

- [x] The reported crash, on the code from before #1232
    `Unhandled 'error' event … spawn /no/such/codex ENOENT` ended the process.
- [x] The same start on today's code
    No crash: #1232 added a listener for a failed start. The start fails with "Codex app-server exited (-2)".
- [!] A Codex that starts and then stops reading
    Today's code still ends the process, with `write EPIPE`. It took a made-up program to get there. Kobble's own process catches errors like this, so I expect it would log one and keep running (not tried).

Not tried: a card built by Bolt with Codex missing.

No real AI answered anything: both talks failed before reaching one.
