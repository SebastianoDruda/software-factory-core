# A text Sieve failed on is now read by the next round

Before, the next round dropped the red row and took nothing out of the text. Now that round takes the signals out of it. If the round fails or is stopped, the text stays red with its reason.

![A pasted text that Sieve could not read](issue-1341-failed.png)
![After a later round: what was taken out of that text and of a second one](issue-1341-both.png)

The cause in Doodle's plan was the real one, and it is corrected: the round and Sieve's list now use the same rule for which texts wait.

All of this was tried in the demo project with the real Claude (Haiku). Sieve was made to fail with a model that does not exist.

- [x] A failed text is read by the next round
  Seen twice: with "Go through them", and with adding a second text. In the second case both texts were read and both rows went away. Signals from both show under the Interview filter.
- [x] A round that is stopped leaves the text red, with its reason
  Pressed Stop just after the round began, then reloaded the page.
- [x] A round that fails again leaves the text red, with its reason
  Ran a second round while Sieve still had the missing model.
- [x] The test for a good round fails without the fix
  Put the old list back for a moment: that one test failed, the other seven passed.

Also worth knowing:

- While a later round reads a failed text, its row stays red. It does not switch to "Sieve is reading it". This is what the plan chose.
- Texts that an earlier round already marked read this way are not brought back. Adding the text again gets it read.
- An earlier try on this card ran one small round on Codex's default model, which used a little of the owner's Codex allowance.
- A failed text's reason ends in two full stops ("access to it.."). This was so before and is left as it is.

<!-- software-factory:try-it %7B%22open%22%3A%22%2Fsignals%22%2C%22setUp%22%3A%22%22%7D -->
