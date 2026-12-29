# Kobble's records now say that sending its problems is off unless you switch it on

Nothing in how Kobble behaves changed. The code was right: decision 1000 had turned the rule around, but decisions 0027 and 0092 still said "on" and were never marked.

- Both decisions are marked "partly superseded by 1000", with a short note at the top, and both decision lists show it.
- Two feature pages, the description Sprocket reads for its send tool and one code comment now say the same. The two pages also name the switch's full place: Settings, Advanced, Looking back.

![Settings, Advanced, Looking back in the running product with no choice ever made: the switch is off](issue-1335-switch.png)

![Sprocket, told about a fault in Kobble while nobody had chosen, writes the post and asks before sending](issue-1335-sprocket.png)

- [x] With no choice ever made, sending is off in the running product

  The switch is off and the server answers `sendToKobble: false`. Switched on and off again, it held after a reload each time.

- [x] The two decisions and both decision lists say the same as the product

  The knowledge base check passes. A search finds the old "unless switched off" rule only inside decision 0027, below its note. That is meant: a decision keeps what was chosen then.

- [x] With sending off, Sprocket asks first and sends nothing by itself

  One real talk on the demo project: it wrote the post, asked "Shall I send it like this?" and sent nothing. I did not answer yes; sending after a yes is covered by the unchanged tests (21 pass).

While trying this, Sprocket said it had opened a file holding this Kobble's local access key. That has nothing to do with this change; it is now its own card, #1432.

The upgrade keeps sending on for a team that had Retrospectives, as before. This card is a bug.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsettings%2Fadvanced%22%2C%22setUp%22%3A%22%22%7D -->
