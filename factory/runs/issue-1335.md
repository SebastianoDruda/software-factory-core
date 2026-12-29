# Kobble's records now say that sending its problems is off unless you switch it on

Nothing in how Kobble behaves changed. The code was right: decision 1000 had turned the rule around, but decisions 0027 and 0092 still said "on" and were never marked.

- Decisions 0027 and 0092 are marked "partly superseded by 1000", with a short note at the top, and both decision lists show it.
- Two feature pages and the description Sprocket reads for its send tool now say "unless the team switched sending on". So does one code comment.

![Settings, Advanced, Looking back in the running product with no choice ever made: the switch is off](issue-1335-switch.png)

- [x] Made it happen before fixing: in the running product, with no choice saved for the team or this computer, the switch is off and the server answers `sendToKobble: false`, while the two decisions said "on".
- [x] The two decisions and both lists say the new rule, and the knowledge base check passes.
- [x] With sending off, Sprocket asks first and sends nothing by itself; the existing tests pass unchanged, with types, lint and format.
  - A team that had Retrospectives keeps sending on after the upgrade, as before.
- [ ] A real talk with Sprocket with the new tool description was not tried, to spare the owner's Claude usage.

Searching still finds the old "unless switched off" wording inside decision 0027, below its note. That is meant: a decision keeps what was chosen then. Other hits for those words are about other switches.
