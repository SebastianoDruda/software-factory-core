# Feature check of card #1028

<!-- prettier-ignore-start -->

Every project now has a shared memory in `factory/memory/`: what people like, facts and rules in small files. It replaces design-rule learning through plan (decision 0109).

- The kobolds write it while people talk, say so, and take something out on "no". A rule is asked first.
- It is saved on its own branch, `factory/memory`, and reaches main only with the next card.
- In a public project, facts and private folders stay on this computer until someone says yes. Names, addresses and keys are held back.
- Claude Code's private memory is off for Kobble's sessions, and the old notes are looked through once.
- Kobble writes its waiting notices into the chat itself.
- A company has nothing to do by hand: the upgrade adds the folders.

**Since the last check** only main was merged in (phone apps on a simulator, #996). The one clash was a code comment, and the memory is untouched. The memory, conversation and phone-tool tests (54 of 54) and the type check passed on the merged code, and the page opens. The journeys below were seen before the merge and keep their verdicts.

## Proof

Not proven: promises 10, 11, 12, 13.

1. A wish, a fact or a like said while talking is kept in the right place, and the kobold says so
   - **Did:** Told Doodle I like big buttons with words, and told Sprocket to write dates out, in the running page.
   - **Mocked:** A design page for buttons was added to the demo project.
   - **Saw:** Doodle said "I'll remember that" and wrote the button wish into the design page, not into taste. Sprocket said the same about dates and wrote taste/dates.md. A customer's name said in talk reached no file.
     ![](issue-1028-round3-sprocket.png)
     ![](issue-1028-round3-first.png)
   - **Verdict:** Proven
2. A rule is kept only after a person says yes
   - **Did:** Told Doodle that ordering must always work without an account, then answered "Yes, keep it".
   - **Saw:** Doodle asked whether to keep it for everybody and wrote rules/no-account.md only after the yes. It asked a turn or two later, not at once.
   - **Verdict:** Proven
3. "No" takes it out, and when something goes against what was noted, Doodle asks which is right
   - **Did:** Said not to remember the button wish. Then said most orders now come from a desk computer, against the noted phone fact and rule.
   - **Saw:** "Taken out: big, plain buttons are no longer remembered." For the desk computer, Doodle asked what holds and left the rule unchanged.
   - **Verdict:** Proven
4. The next sketch and answer follow the memory, including a folder somebody added by hand, and "this time" does not change it
   - **Did:** Asked for a coloured border this time, then for our own words, in new explorations. Asked the Expert and ran Mimic.
   - **Saw:** The border was drawn and the screens file stayed as it was. The button then read "Add to trolley", from the hand-added words folder. The Expert and Mimic's plan used the noted facts.
     ![](issue-1028-round3-sketch.png)
     ![](issue-1028-round3-expert.png)
     ![](issue-1028-round3-mimic.png)
   - **Verdict:** Proven
5. Kobble tells people in the chat about a clash, a held-back folder, a held-back name and what it carried over
   - **Did:** Opened an exploration with all four waiting, sent a message to the real Doodle, reloaded, and narrowed to phone width.
   - **Mocked:** The clash and carried-over notices were put into the copy's memory state by hand. The held folder and held name were found by the real sharing.
   - **Saw:** All four appeared once under Doodle's answer, stayed after reload and fitted the phone.
     ![](issue-1028-round3-lines.png)
     ![](issue-1028-round3-phone.png)
   - **Verdict:** Proven
6. Old private notes are looked through once: what is true is carried over, what is out of date, already written down or about a person is left out
   - **Did:** Ran the look-through with the real AI on made-up old notes, and ran its tests.
   - **Mocked:** Made-up notes and project; the resulting line was put into the demo by hand. Other languages were not run.
   - **Saw:** The true note was carried over. The outdated one, the known one and two about a person were left out, and the old notes were unchanged. After a fix from the check it wrote a fact, not a rule, and said it in one plain English sentence.
   - **Verdict:** Proven
7. The memory is shared by itself, never to main, and a private folder or a name stays on this computer until it may go
   - **Did:** Watched the demo's repository after changes, marked a folder private, answered yes, and ran the sharing tests.
   - **Mocked:** A repository on this computer stood in for GitHub, and a folder marked private stood in for a public project.
   - **Saw:** Changes arrived on factory/memory and main did not move. The private folder went only after the yes. A file naming a person was held until Doodle took the name out. Tests for public projects, keys, addresses, two computers and no internet passed.
   - **Verdict:** Proven
8. Signals add to the memory in general words, and people see the memory next to Doodle's files
   - **Did:** Ran Sieve once on three signals with made-up names, then opened the files panel.
   - **Saw:** Sieve added a general line to the customers fact, with no names. The panel listed the memory files and opened one.
     ![](issue-1028-round3-panel.png)
   - **Verdict:** Proven
9. New and upgraded projects get the memory, agents read it, and it travels with cards without starting tests or holding a merge
   - **Did:** Ran the memory, conversation and phone-tool tests again after main was merged in: 54 of 54 passed, and so did the type check.
   - **Saw:** Tests passed for new projects, upgrade and carry-over, rules given in full, private memory off, cards taking the newest memory, no extra tests or merge hold, and empty or odd files.
   - **Verdict:** Proven
10. A truly public project on GitHub keeps facts and private folders back until a person says yes
   - **Verdict:** Not proven: The copy has no public GitHub repository; only tests and a stand-in were possible.
   - **Look at:** What reaches GitHub from a public project
   - **Try it:** In a public project, tell Doodle a fact, wait two minutes and look at the factory/memory branch on GitHub.
   - **Should see:** Only likes, rules and design pages appear until you say yes to Doodle.
11. A protected main on GitHub does not stop the memory being shared
   - **Verdict:** Not proven: No real GitHub repository with a protected main was available.
   - **Look at:** The factory/memory branch on a protected project
   - **Try it:** In a project with a protected main, tell Doodle a like and look at GitHub two minutes later.
   - **Should see:** The branch updates a minute or so after a change, and main stays as it was.
12. Kobolds running on Codex keep the memory the same way and write nothing else
   - **Verdict:** Not proven: Codex was not available in the copy.
   - **Look at:** What a Codex kobold says and which files change
   - **Try it:** Switch a kobold to Codex and tell it something you like.
   - **Should see:** It says "I'll remember that" and only memory and design files change.
13. A kobold's answer never hangs in a way Stop cannot end
   - **Verdict:** Not proven: The builder saw one hang and its cause was not found. The later checks saw none, and Stop ended a running answer.
   - **Look at:** An answer that stays on "Thinking"
   - **Try it:** If an answer keeps thinking for several minutes, press Stop.
   - **Should see:** Stop ends it and you can write again.

## Feature check limited

The copy has no real GitHub repository and no Codex. So a truly public project, a protected main on GitHub and the kobolds running on Codex were not tried. On this computer I used a local stand-in for GitHub and the real Claude AI.

## Not checked

- German and Italian notices were not looked at again
- Browsers other than the check's own
- The journeys with the AI were not repeated after main was merged in, since the merge does not touch the memory

## Next step

On this computer, with the real AI, the shared memory worked as agreed, and merging the latest changes did not affect it. A public or protected GitHub project and Codex could not be tried, so check what appears on GitHub the first time you use a public project.

<!-- software-factory:check {"promises":[{"promise":"A wish, a fact or a like said while talking is kept in the right place, and the kobold says so","verdict":"proven","did":"Told Doodle I like big buttons with words, and told Sprocket to write dates out, in the running page.","saw":"Doodle said \"I'll remember that\" and wrote the button wish into the design page, not into taste. Sprocket said the same about dates and wrote taste/dates.md. A customer's name said in talk reached no file.","mocked":"A design page for buttons was added to the demo project.","screenshots":["factory/runs/issue-1028-round3-sprocket.png","factory/runs/issue-1028-round3-first.png"]},{"promise":"A rule is kept only after a person says yes","verdict":"proven","did":"Told Doodle that ordering must always work without an account, then answered \"Yes, keep it\".","saw":"Doodle asked whether to keep it for everybody and wrote rules/no-account.md only after the yes. It asked a turn or two later, not at once."},{"promise":"\"No\" takes it out, and when something goes against what was noted, Doodle asks which is right","verdict":"proven","did":"Said not to remember the button wish. Then said most orders now come from a desk computer, against the noted phone fact and rule.","saw":"\"Taken out: big, plain buttons are no longer remembered.\" For the desk computer, Doodle asked what holds and left the rule unchanged.","doubts":[3]},{"promise":"The next sketch and answer follow the memory, including a folder somebody added by hand, and \"this time\" does not change it","verdict":"proven","did":"Asked for a coloured border this time, then for our own words, in new explorations. Asked the Expert and ran Mimic.","saw":"The border was drawn and the screens file stayed as it was. The button then read \"Add to trolley\", from the hand-added words folder. The Expert and Mimic's plan used the noted facts.","doubts":[2,9],"screenshots":["factory/runs/issue-1028-round3-sketch.png","factory/runs/issue-1028-round3-expert.png","factory/runs/issue-1028-round3-mimic.png"]},{"promise":"Kobble tells people in the chat about a clash, a held-back folder, a held-back name and what it carried over","verdict":"proven","did":"Opened an exploration with all four waiting, sent a message to the real Doodle, reloaded, and narrowed to phone width.","saw":"All four appeared once under Doodle's answer, stayed after reload and fitted the phone.","mocked":"The clash and carried-over notices were put into the copy's memory state by hand. The held folder and held name were found by the real sharing.","doubts":[9,11,13],"screenshots":["factory/runs/issue-1028-round3-lines.png","factory/runs/issue-1028-round3-phone.png"]},{"promise":"Old private notes are looked through once: what is true is carried over, what is out of date, already written down or about a person is left out","verdict":"proven","did":"Ran the look-through with the real AI on made-up old notes, and ran its tests.","saw":"The true note was carried over. The outdated one, the known one and two about a person were left out, and the old notes were unchanged. After a fix from the check it wrote a fact, not a rule, and said it in one plain English sentence.","mocked":"Made-up notes and project; the resulting line was put into the demo by hand. Other languages were not run.","doubts":[1,12]},{"promise":"The memory is shared by itself, never to main, and a private folder or a name stays on this computer until it may go","verdict":"proven","did":"Watched the demo's repository after changes, marked a folder private, answered yes, and ran the sharing tests.","saw":"Changes arrived on factory/memory and main did not move. The private folder went only after the yes. A file naming a person was held until Doodle took the name out. Tests for public projects, keys, addresses, two computers and no internet passed.","mocked":"A repository on this computer stood in for GitHub, and a folder marked private stood in for a public project.","doubts":[3,8,13]},{"promise":"Signals add to the memory in general words, and people see the memory next to Doodle's files","verdict":"proven","did":"Ran Sieve once on three signals with made-up names, then opened the files panel.","saw":"Sieve added a general line to the customers fact, with no names. The panel listed the memory files and opened one.","doubts":[2],"screenshots":["factory/runs/issue-1028-round3-panel.png"]},{"promise":"New and upgraded projects get the memory, agents read it, and it travels with cards without starting tests or holding a merge","verdict":"proven","did":"Ran the memory, conversation and phone-tool tests again after main was merged in: 54 of 54 passed, and so did the type check.","saw":"Tests passed for new projects, upgrade and carry-over, rules given in full, private memory off, cards taking the newest memory, no extra tests or merge hold, and empty or odd files."},{"promise":"A truly public project on GitHub keeps facts and private folders back until a person says yes","verdict":"not-proven","why":"The copy has no public GitHub repository; only tests and a stand-in were possible.","doubts":[3,4,8,10,14],"look_at":"What reaches GitHub from a public project","try_it":"In a public project, tell Doodle a fact, wait two minutes and look at the factory/memory branch on GitHub.","should_see":"Only likes, rules and design pages appear until you say yes to Doodle."},{"promise":"A protected main on GitHub does not stop the memory being shared","verdict":"not-proven","why":"No real GitHub repository with a protected main was available.","doubts":[4,10,16],"look_at":"The factory/memory branch on a protected project","try_it":"In a project with a protected main, tell Doodle a like and look at GitHub two minutes later.","should_see":"The branch updates a minute or so after a change, and main stays as it was."},{"promise":"Kobolds running on Codex keep the memory the same way and write nothing else","verdict":"not-proven","why":"Codex was not available in the copy.","doubts":[5,7,15],"look_at":"What a Codex kobold says and which files change","try_it":"Switch a kobold to Codex and tell it something you like.","should_see":"It says \"I'll remember that\" and only memory and design files change."},{"promise":"A kobold's answer never hangs in a way Stop cannot end","verdict":"not-proven","why":"The builder saw one hang and its cause was not found. The later checks saw none, and Stop ended a running answer.","doubts":[6],"look_at":"An answer that stays on \"Thinking\"","try_it":"If an answer keeps thinking for several minutes, press Stop.","should_see":"Stop ends it and you can write again."}],"limited":"The copy has no real GitHub repository and no Codex. So a truly public project, a protected main on GitHub and the kobolds running on Codex were not tried. On this computer I used a local stand-in for GitHub and the real Claude AI.","not_checked":["German and Italian notices were not looked at again","Browsers other than the check's own","The journeys with the AI were not repeated after main was merged in, since the merge does not touch the memory"],"next_step":{"answer":"safe","say":"On this computer, with the real AI, the shared memory worked as agreed, and merging the latest changes did not affect it. A public or protected GitHub project and Codex could not be tried, so check what appears on GitHub the first time you use a public project."},"try_it":{"open":"/planning","set_up":"an exploration with the idea \"We never want coloured borders around things.\"."}} -->

<!-- prettier-ignore-end -->
