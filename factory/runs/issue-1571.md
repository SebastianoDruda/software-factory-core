# A slow merge step now says where its time went

The four minutes in the reported run **cannot be explained after the fact**, because nothing about them was recorded. From now on the merge is recorded, so the next slow one shows its wait.

- **History** shows **Waiting for GitHub** for a slow merge.
- **Sieve** now sees how long each step took. For a step of 2 minutes or more it also sees what the time went on, or that nothing was recorded.
- Runs from before this change still show **Nothing recorded**.

History on the built page. It reads a run saved by a real merge against a pretend GitHub that took 4 minutes (by a moved clock):

![History: the merge took 4 minutes, all of it waiting for GitHub](issue-1571-history.png)

![The same on a phone](issue-1571-history-phone.png)

## What turned out differently from the plan

- The counting of times now lives in one place that History and Sieve both use.
- For several cards merged together, the wait for the turn to merge is recorded too.

## What was tried

- [x] A merge that waits 4 minutes shows **Waiting for GitHub** in History, on computer and phone
  Seen on the built page from the server, with the saved run above. No browser errors.
- [x] Several cards merged together each record the wait
  Three cards, a 4-minute merge: the wait is kept in the card's merge step as one GitHub part. Seen in the saved run, not opened in History.
- [x] A run from before the change shows **Nothing recorded for 7 min**
- [x] Sieve says where a slow merge's time went
  One real Sieve answer on the saved run: "The merge step took 4 minutes, and all of that time is recorded as waiting for GitHub." It added that the record does not say what GitHub was busy with.
- [x] Sieve does not invent a cause when nothing was recorded
  Taken from Build's one real Sieve answer, not run again: "nothing was recorded, so the step could have been stuck and nobody can tell".
- [ ] A merge on the real GitHub
  Not run: no GitHub project for trying is used here. The merge request is still sent only once.

## Unsure

- Whether GitHub was what took the four minutes is not proven.
- After a group is merged, writing each card's note is outside the merge step. If it is slow, History shows it as time after the last step.

<!-- software-factory:untried dashboard,server -->
## Changed, but not tried running

The card changes these, and they were never started while it was tried:

- Kobble's page
- Kobble's server
<!-- /software-factory:untried -->
