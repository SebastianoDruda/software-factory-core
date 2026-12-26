# Feature check of card #1028

<!-- prettier-ignore-start -->

Every project now has a shared memory in `factory/memory/`: what people like, facts and rules in small files that the kobolds keep while people talk. The memory is shared on its own branch, `factory/memory`, and reaches main with the next card. A rule is asked first, a public project holds facts and private folders back until a yes, and Claude Code's private memory is off.

What people like is written as the preference behind their words: one neutral sentence with why. Rules stay exactly as agreed to. A company has nothing to do by hand.

Since the last check only main was merged in (test accounts for trying, #1042). The one place it touches the memory is Doodle's guide, where the clash was settled keeping the correction rule. The memory, upgrade and agent-rights tests (41 of 41) and the type check passed, and one talk with the real Doodle still kept a wish correctly. In that talk Doodle said once that its connection to the board had dropped; the next messages drew fine.

## Proof

Not proven: promises 15, 16, 17, 18, 19.

1. What people like is written as one neutral sentence about the preference behind their words, not as their words
   - **Did:** Earlier round with both examples several times; this round, after main was merged in, sent the icons wish to the real Doodle again.
   - **Saw:** This round: "Things in a list can be told apart at a glance, for instance by an icon, so nobody has to read each one to find theirs.", with no phrase of yours. Earlier: the "try it" wish was kept in 4 of 4 runs after the added reminder line.
     ![](issue-1028-pref-run1.png)
     ![](issue-1028-pref-tryit-a.png)
   - **Verdict:** Proven
2. Doodle says the sentence at once as it wrote it, a similar wish adds no second line, and an unclear wish is written narrowly or asked about
   - **Did:** Earlier round, three runs each; this round, asked again for no coloured outline round the cards.
   - **Saw:** This round the said sentence matched the file and the outline wish added no second line. Earlier, the unclear wish was asked about once and written twice; once the said sentence was shorter than the filed one.
     ![](issue-1028-pref-run3.png)
     ![](issue-1028-after-main.png)
   - **Verdict:** Proven
3. A rule is asked first and stands exactly as the person said yes to it
   - **Did:** Kept from the earlier round, three runs; the merge does not touch it.
   - **Saw:** Each time Doodle asked first and wrote exactly that sentence under rules/ only after the yes.
     ![](issue-1028-pref-run2.png)
   - **Verdict:** Proven
4. One-off requests are just done and not remembered
   - **Did:** Kept from the earlier round with four one-off requests.
   - **Saw:** Each change was drawn and no memory file changed.
   - **Verdict:** Proven
5. The wording also holds in a German talk
   - **Did:** Kept from the earlier round with both examples in German.
   - **Saw:** Both were kept as preferences. One line still ended with "which grates", an echo of the mood that the rule says to leave out.
     ![](issue-1028-pref-german.png)
   - **Verdict:** Proven
6. Sieve and the lines carried over are written as preferences, and a rule-like line stays as it is
   - **Did:** Kept from the earlier round: Sieve on three made-up signals and three real-AI rewrites of carried lines.
   - **Mocked:** Made-up signals and carried lines; the rewrite has no screen and was run by a script.
   - **Saw:** Sieve added a neutral line with how it is known and no names. The carried lines lost their angry wording in 3 of 3, and the rule-like line stayed.
   - **Verdict:** Proven
7. "No" takes a line out, and when something goes against what is written, Doodle asks which is right
   - **Did:** Kept from the earlier round.
   - **Saw:** The line was removed on "no", and a fact against the phone rule was asked about while the rule stayed.
   - **Verdict:** Proven
8. A wish, a fact or a like said while talking is kept in the right place
   - **Did:** This round sent a wish about screens to the real Doodle after main was merged in; facts and design pages are kept from earlier rounds.
   - **Mocked:** A design page for buttons was added to the demo project in an earlier round.
   - **Saw:** The wish went into taste/screens.md and the drawing showed an icon for each kind, without coloured outlines.
     ![](issue-1028-after-main.png)
     ![](issue-1028-round3-sprocket.png)
   - **Verdict:** Proven
9. The next sketch and answer follow the memory, including a folder added by hand
   - **Did:** Kept from the earlier round, where new explorations, the Expert and Mimic were tried.
   - **Saw:** The button read "Add to trolley" from a hand-added folder, and the Expert and Mimic used the noted facts.
     ![](issue-1028-round3-sketch.png)
     ![](issue-1028-round3-expert.png)
     ![](issue-1028-round3-mimic.png)
   - **Verdict:** Proven
10. Kobble tells people in the chat about a clash, a held-back folder, a held-back name and what it carried over
   - **Did:** Kept from the earlier round with all four waiting, then a reload and phone width.
   - **Mocked:** The clash and carried-over notices were put into the memory state by hand.
   - **Saw:** All four appeared once under Doodle's answer and stayed after the reload.
     ![](issue-1028-round3-lines.png)
     ![](issue-1028-round3-phone.png)
   - **Verdict:** Proven
11. Old private notes are looked through once: what is true is carried over, the rest left out
   - **Did:** Kept from the earlier real-AI run on made-up notes; the notes tests passed again this round.
   - **Mocked:** Made-up notes and project.
   - **Saw:** The true note was carried over; the outdated one, the known one and two about a person were left out, and the old notes were unchanged.
   - **Verdict:** Proven
12. The memory is shared by itself, never to main, and a private folder or a name stays on this computer until it may go
   - **Did:** Kept from the earlier round; the sharing tests passed again this round.
   - **Mocked:** A repository on this computer stood in for GitHub, and a folder marked private for a public project.
   - **Saw:** Changes arrived on factory/memory, main did not move, and the private folder went only after the yes.
   - **Verdict:** Proven
13. Signals add to the memory in general words, and people see the memory next to Doodle's files
   - **Did:** Kept from the earlier rounds.
   - **Saw:** Sieve added a general line with no names; the panel listed and opened the memory files.
     ![](issue-1028-round3-panel.png)
   - **Verdict:** Proven
14. New and upgraded projects get the memory, agents read it, and it travels with cards without starting tests or holding a merge
   - **Did:** Ran the memory, upgrade and agent-rights tests and the type check on the merged code.
   - **Saw:** 41 of 41 passed and the type check passed; Claude Code's private memory is still switched off.
   - **Verdict:** Proven
15. A correction Bolt writes in Review is also worded as a preference
   - **Verdict:** Not proven: Bolt's page was not changed and a review correction was not tried. A wish told to Sprocket came out mostly neutral, with one word of the person's left in.
   - **Look at:** A line Bolt adds after your comment in Review
   - **Try it:** On a card in Review, ask for a change to how something looks, in your own casual words, then read the design page on the card's branch.
   - **Should see:** One neutral sentence about what you like, not your words.
16. A truly public project on GitHub keeps facts and private folders back until a person says yes
   - **Verdict:** Not proven: The copy has no public GitHub repository; only tests and a stand-in were possible.
   - **Look at:** What reaches GitHub from a public project
   - **Try it:** In a public project, tell Doodle a fact, wait two minutes and look at the factory/memory branch on GitHub.
   - **Should see:** Only likes, rules and design pages appear until you say yes to Doodle.
17. A protected main on GitHub does not stop the memory being shared
   - **Verdict:** Not proven: No real GitHub repository with a protected main was available.
   - **Look at:** The factory/memory branch on a protected project
   - **Try it:** In a project with a protected main, tell Doodle a like and look at GitHub two minutes later.
   - **Should see:** The branch updates about a minute after a change, and main stays as it was.
18. Kobolds running on Codex keep the memory the same way and write nothing else
   - **Verdict:** Not proven: Codex was not available in the copy.
   - **Look at:** What a Codex kobold says and which files change
   - **Try it:** Switch a kobold to Codex and tell it something you like.
   - **Should see:** It says "I'll remember that" and only memory and design files change.
19. A kobold's answer never hangs in a way Stop cannot end
   - **Verdict:** Not proven: The builder saw one hang and its cause was not found. The later checks saw none.
   - **Look at:** An answer that stays on "Thinking"
   - **Try it:** If an answer keeps thinking for several minutes, press Stop.
   - **Should see:** Stop ends it and you can write again.

## Feature check limited

The copy has no public or protected GitHub repository and no Codex, and I did not try a correction Bolt writes in Review. A local stand-in replaced GitHub; the Claude AI was the real one.

## Not checked

- Italian talks
- Browsers other than the check's own
- The new test-accounts feature that came in from main
- Why Doodle's connection to the board dropped once
- The full test suite, which the factory runs next

## Next step

The memory still works after the latest merge: likes are kept as neutral preferences and rules stay word for word. Now and then a line carries one of the person's words, so glance at what Doodle says it will remember.

<!-- software-factory:check {"promises":[{"promise":"What people like is written as one neutral sentence about the preference behind their words, not as their words","verdict":"proven","did":"Earlier round with both examples several times; this round, after main was merged in, sent the icons wish to the real Doodle again.","saw":"This round: \"Things in a list can be told apart at a glance, for instance by an icon, so nobody has to read each one to find theirs.\", with no phrase of yours. Earlier: the \"try it\" wish was kept in 4 of 4 runs after the added reminder line.","screenshots":["factory/runs/issue-1028-pref-run1.png","factory/runs/issue-1028-pref-tryit-a.png"]},{"promise":"Doodle says the sentence at once as it wrote it, a similar wish adds no second line, and an unclear wish is written narrowly or asked about","verdict":"proven","did":"Earlier round, three runs each; this round, asked again for no coloured outline round the cards.","saw":"This round the said sentence matched the file and the outline wish added no second line. Earlier, the unclear wish was asked about once and written twice; once the said sentence was shorter than the filed one.","screenshots":["factory/runs/issue-1028-pref-run3.png","factory/runs/issue-1028-after-main.png"]},{"promise":"A rule is asked first and stands exactly as the person said yes to it","verdict":"proven","did":"Kept from the earlier round, three runs; the merge does not touch it.","saw":"Each time Doodle asked first and wrote exactly that sentence under rules/ only after the yes.","screenshots":["factory/runs/issue-1028-pref-run2.png"]},{"promise":"One-off requests are just done and not remembered","verdict":"proven","did":"Kept from the earlier round with four one-off requests.","saw":"Each change was drawn and no memory file changed."},{"promise":"The wording also holds in a German talk","verdict":"proven","did":"Kept from the earlier round with both examples in German.","saw":"Both were kept as preferences. One line still ended with \"which grates\", an echo of the mood that the rule says to leave out.","doubts":[21],"screenshots":["factory/runs/issue-1028-pref-german.png"]},{"promise":"Sieve and the lines carried over are written as preferences, and a rule-like line stays as it is","verdict":"proven","did":"Kept from the earlier round: Sieve on three made-up signals and three real-AI rewrites of carried lines.","saw":"Sieve added a neutral line with how it is known and no names. The carried lines lost their angry wording in 3 of 3, and the rule-like line stayed.","mocked":"Made-up signals and carried lines; the rewrite has no screen and was run by a script.","doubts":[12]},{"promise":"\"No\" takes a line out, and when something goes against what is written, Doodle asks which is right","verdict":"proven","did":"Kept from the earlier round.","saw":"The line was removed on \"no\", and a fact against the phone rule was asked about while the rule stayed.","doubts":[3]},{"promise":"A wish, a fact or a like said while talking is kept in the right place","verdict":"proven","did":"This round sent a wish about screens to the real Doodle after main was merged in; facts and design pages are kept from earlier rounds.","saw":"The wish went into taste/screens.md and the drawing showed an icon for each kind, without coloured outlines.","mocked":"A design page for buttons was added to the demo project in an earlier round.","screenshots":["factory/runs/issue-1028-after-main.png","factory/runs/issue-1028-round3-sprocket.png"]},{"promise":"The next sketch and answer follow the memory, including a folder added by hand","verdict":"proven","did":"Kept from the earlier round, where new explorations, the Expert and Mimic were tried.","saw":"The button read \"Add to trolley\" from a hand-added folder, and the Expert and Mimic used the noted facts.","doubts":[2,9],"screenshots":["factory/runs/issue-1028-round3-sketch.png","factory/runs/issue-1028-round3-expert.png","factory/runs/issue-1028-round3-mimic.png"]},{"promise":"Kobble tells people in the chat about a clash, a held-back folder, a held-back name and what it carried over","verdict":"proven","did":"Kept from the earlier round with all four waiting, then a reload and phone width.","saw":"All four appeared once under Doodle's answer and stayed after the reload.","mocked":"The clash and carried-over notices were put into the memory state by hand.","doubts":[9,11,13],"screenshots":["factory/runs/issue-1028-round3-lines.png","factory/runs/issue-1028-round3-phone.png"]},{"promise":"Old private notes are looked through once: what is true is carried over, the rest left out","verdict":"proven","did":"Kept from the earlier real-AI run on made-up notes; the notes tests passed again this round.","saw":"The true note was carried over; the outdated one, the known one and two about a person were left out, and the old notes were unchanged.","mocked":"Made-up notes and project.","doubts":[1,12]},{"promise":"The memory is shared by itself, never to main, and a private folder or a name stays on this computer until it may go","verdict":"proven","did":"Kept from the earlier round; the sharing tests passed again this round.","saw":"Changes arrived on factory/memory, main did not move, and the private folder went only after the yes.","mocked":"A repository on this computer stood in for GitHub, and a folder marked private for a public project.","doubts":[3,8,13]},{"promise":"Signals add to the memory in general words, and people see the memory next to Doodle's files","verdict":"proven","did":"Kept from the earlier rounds.","saw":"Sieve added a general line with no names; the panel listed and opened the memory files.","doubts":[2],"screenshots":["factory/runs/issue-1028-round3-panel.png"]},{"promise":"New and upgraded projects get the memory, agents read it, and it travels with cards without starting tests or holding a merge","verdict":"proven","did":"Ran the memory, upgrade and agent-rights tests and the type check on the merged code.","saw":"41 of 41 passed and the type check passed; Claude Code's private memory is still switched off."},{"promise":"A correction Bolt writes in Review is also worded as a preference","verdict":"not-proven","why":"Bolt's page was not changed and a review correction was not tried. A wish told to Sprocket came out mostly neutral, with one word of the person's left in.","doubts":[22],"look_at":"A line Bolt adds after your comment in Review","try_it":"On a card in Review, ask for a change to how something looks, in your own casual words, then read the design page on the card's branch.","should_see":"One neutral sentence about what you like, not your words."},{"promise":"A truly public project on GitHub keeps facts and private folders back until a person says yes","verdict":"not-proven","why":"The copy has no public GitHub repository; only tests and a stand-in were possible.","doubts":[3,4,8,10,14,17],"look_at":"What reaches GitHub from a public project","try_it":"In a public project, tell Doodle a fact, wait two minutes and look at the factory/memory branch on GitHub.","should_see":"Only likes, rules and design pages appear until you say yes to Doodle."},{"promise":"A protected main on GitHub does not stop the memory being shared","verdict":"not-proven","why":"No real GitHub repository with a protected main was available.","doubts":[4,10,16,18],"look_at":"The factory/memory branch on a protected project","try_it":"In a project with a protected main, tell Doodle a like and look at GitHub two minutes later.","should_see":"The branch updates about a minute after a change, and main stays as it was."},{"promise":"Kobolds running on Codex keep the memory the same way and write nothing else","verdict":"not-proven","why":"Codex was not available in the copy.","doubts":[5,7,15,19],"look_at":"What a Codex kobold says and which files change","try_it":"Switch a kobold to Codex and tell it something you like.","should_see":"It says \"I'll remember that\" and only memory and design files change."},{"promise":"A kobold's answer never hangs in a way Stop cannot end","verdict":"not-proven","why":"The builder saw one hang and its cause was not found. The later checks saw none.","doubts":[6,20],"look_at":"An answer that stays on \"Thinking\"","try_it":"If an answer keeps thinking for several minutes, press Stop.","should_see":"Stop ends it and you can write again."}],"limited":"The copy has no public or protected GitHub repository and no Codex, and I did not try a correction Bolt writes in Review. A local stand-in replaced GitHub; the Claude AI was the real one.","not_checked":["Italian talks","Browsers other than the check's own","The new test-accounts feature that came in from main","Why Doodle's connection to the board dropped once","The full test suite, which the factory runs next"],"next_step":{"answer":"safe","say":"The memory still works after the latest merge: likes are kept as neutral preferences and rules stay word for word. Now and then a line carries one of the person's words, so glance at what Doodle says it will remember."},"try_it":{"open":"/planning","set_up":"an exploration with the idea \"ugh, everything looks the same, add icons or something.\"."}} -->

<!-- prettier-ignore-end -->
