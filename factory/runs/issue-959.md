# Work brought back by a revert keeps its old run record

A card that brings reverted work back is no longer refused because the old run record carries the earlier card's number. A record now counts as new only when main has never held it. No screen changes, and there is nothing for a company to do.

- [x] A card that brings reverted work back goes through

  Tried in the demo with the real board and builder:

  1. Card #921, which has a run record and a picture, was merged.
  2. Card #922 took it back, and was merged.
  3. Card #923 brought it back.

  #923 kept the name `factory/runs/issue-921.md`, passed the quick check with no fix round and reached Review.

  ![Card #923, which brought the work of #921 back, ready for review](issue-959-brought-back.png)

- [x] A new record under another card's number is still refused

  Seen in the tests only, which use a small real git repository. All five pass: a brought-back record (also with a line added), a new record under another number, one that only sat on an unmerged branch, and the card's own record.

- [~] The problem was seen happening before the fix

  You asked for this. I did not watch a card being refused on the old code. I ran the old name rule alone on #923's real branch, and it names `factory/runs/issue-921.md` as wrong, so the old check would have refused it. The builder reported seeing a refusal and a fix round in an earlier demo; that demo has since been made anew, so I could not look at it.

## Good to know

- **A difference from the report:** in the report the refusal came after the feature had been tried. The same check also runs at the quick check, before that, and the fix covers both.
- **Still the same:** a record that really is misnamed is only caught at the checks step.
- **A separate fault, now card #1322:** the demo project does not ignore its scratch folder, so demo cards commit throwaway files. It made #923 run its quick check a second time.
- **Settings:** this copy has no `.env` for the server or the page and there is no example file. Adding one would help.
- **All tests** were not run here; they run before the merge.
