# A text Sieve failed on is now read by the next round

The next round of Sieve now lists a text it failed on before, so it takes the signals out of it. If that round fails or is stopped, the text stays red with its reason. The cause was the one in Doodle's plan: the round counted failed texts and marked them read, but Sieve's list left them out.

![The pasted text, red after Sieve could not run](issue-1341-failed.png)
![After the next round: the Interview filter shows what was taken out of it](issue-1341-after.png)

- [x] A failed text is read by the next round
  Tried in the demo project with the real Claude: a model that does not exist, paste, red row, then Haiku and "Go through them". The row stayed red while the round ran, then two signals came out of it (order history, receipts by email).
- [x] A round that fails or is stopped leaves the text failed, with its reason
  Checked by tests with a stand-in for the AI, not in the app.
- [x] The test for a good round fails without the fix

Also worth knowing:

- Texts that an earlier round already marked read this way are not brought back. Adding the text again gets it read.
- While trying, I first picked Codex for Sieve to make it fail. It was signed in after all, so one small round ran on Codex's default model (the same text, stopped late). This used a little of the owner's Codex allowance.
- A failed text's reason ends in two full stops ("access to it.."). This was so before and is left as it is.
