# Agents are told the two-minute browser limit before they start

A kobold now reads, before its first call, that one browser call may take 120 seconds at most, and that past it the browser is restarted and the open page is lost.

- [x] The three browser tools that can run long (run a script, evaluate, wait for) say the limit in their descriptions, for every kobold that has a browser
- [x] Bolt's and Mimic's starting words say it too, next to the line about the browser
- [x] The message after a restart now says the limit and to split longer work into several calls
- [x] Tried with a real browser from this copy: all three descriptions carried the line, and a script waiting 150 seconds was stopped at 120 with the new message

The limit itself is unchanged. The starting words were checked in tests only, not in a live builder run. An agent can still ignore the line; only a longer run of reports will show whether the lost pages stop.

Nothing to do for a company.
