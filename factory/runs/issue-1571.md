# A slow merge step now says where its time went

The four minutes in the reported run **cannot be explained after the fact**: nothing about them was recorded. From now on the merge is recorded, so the next slow one shows its wait.

- **History** shows **Waiting for GitHub** for a slow merge, for one card and for several merged together.
- **Sieve** now sees how long each step took. For a step of 2 minutes or more it also sees what the time went on, and what nothing recorded.
- Sieve is told to say that nothing was recorded and not to invent a cause.
- Runs from before this change still show **Nothing recorded**.

![History: a merge of 7 minutes, 4 of them waiting for GitHub](issue-1571-history.png)

![The same on a phone](issue-1571-history-phone.png)

The pictures use a made-up run, answered to the page in place of the server's.

## What turned out differently from the plan

- The counting of times now lives in one place that History and Sieve both use (`packages/server/src/run-times.ts`).
- For several cards, the wait for the turn to merge is recorded too.

## What was tried

- [x] A merge that waits 4 minutes is kept as **Waiting for GitHub**, alone and grouped
  Tests with a moved clock and a local stand-in for GitHub.
- [x] Sieve's summary lists a slow step's parts and the unrecorded time
- [x] One real Sieve answer on a made-up slow merge
  It said: "for the other 6 minutes nothing was recorded, so the step could have been stuck and nobody can tell". It named no cause.
- [x] History on computer and phone
- [ ] A merge on the real GitHub
  Not run. The request itself is unchanged and still sent only once.

## Unsure

- Whether GitHub was what took the four minutes is not proven.
- After a group is merged, writing each card's note is outside the merge step. If it is slow, History shows it as time after the last step.
