# Work brought back by a revert keeps its old run record

A card that brings reverted work back is no longer refused because the old run record carries the earlier card's number. A record now counts as new only when main has never held it.

- [x] Seen in the running product before the fix

  In the demo, with the real builder: a card (#921) with a run record was merged and taken back, then card #922 brought it back. The quick check refused it with "Records not named after card #922". Bolt spent a fix round renaming the record and its picture, and the checks ran again.

- [x] After the fix, the same kind of card goes through

  Card #923 brought the same work back. The record stayed `factory/runs/issue-921.md` and the quick check passed with no fix round.

- [x] A new record under another card's number is still refused

  Tests on a small real git repository cover this, a record that only sat on an unmerged branch, the card's own record, and a brought-back record with or without an added line. The two brought-back cases failed before the fix.

## Good to know

- **Built as planned.** The check asks git whether main has held the file before. Docs and the lesson about resuming a stuck card are updated.
- **When it showed up differed a little.** In the demo the refusal came at the quick check, before the feature was tried, and not after it as in the report. It is the same check in both places.
- **Not changed:** a record that really is misnamed is still only caught at the checks step.
- **Nothing for a company to do.**
- **What I left in the demo:** card #921 merged and taken back, and cards #922 and #923 in Review. Bolt is switched off again.
- **Settings:** this copy has no `.env` for the server or the page, and there is no example file. Adding one would help.
- **All tests** were not run here; they run before the merge.
