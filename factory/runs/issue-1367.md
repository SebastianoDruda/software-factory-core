# A restart no longer makes a finished Build run again

If Kobble restarts while a card's feature check is running, the card now goes on with the checks. Build does not run again. The check itself runs once more, because its result never reached Kobble.

There were two causes:

1. **The one Doodle found.** A restart marks the interrupted run as cut off, and Kobble only looked for runs still open. A short wait right after the restart (such as no disk space) could hide it too.
2. **One more, seen in the demo.** When Bolt files a card for something it noticed, Kobble writes "Noticed while working on this" on the card being built. That counted as somebody asking for more, so Build ran again.

- [x] Made it happen in the running product before fixing it
      Demo card #921: the server was restarted during the feature check. The run was marked as cut off, and the next run did Build again.
- [x] After the fix, a restart during the feature check goes on with the check
      Demo card #923: the next run went take, sync, quick check, feature check. No Build.
- [x] The second cause
      Seen on demo card #922: Build ran again after a restart, with the "Noticed" line on the card. Its fix is covered by a test, not by another live restart.
- [x] Cut off during Build, or somebody wrote on the card since: Build runs again
      Tests only. The restart tests now close the run as a real restart does, and four of them fail without the fix.
- [ ] The two original sightings
      I did not read their run records, so I can't say which of the two causes hit them. I also did not find out why the tool servers stopped answering. A restart or stop of Kobble explains it, but that is a guess.

**Not sure about:** any other comment an agent writes on a card while building still counts as somebody asking for more, because Kobble can't tell who wrote it.

**Used in the demo:** real Claude runs on cards #921, #922 and #923. #922 was a card Bolt had filed itself, which I moved to To do by mistake for my own new one. The demo's builder is switched off again.

Nothing to do for a company.
