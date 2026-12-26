# Feature check of card #1075

<!-- prettier-ignore-start -->

## #1075 A new phone app passes its own checks, also after Expo's next small release

**What was built**
- The starter's packages are updated.
- A new phone app's packages are fitted to what Expo expects that day after they are installed. Without internet the starter's versions stay.
- A newer small release of Expo is only said. It fails a change that adds or changes a package.
- A package from another Expo version always fails.
- Existing phone apps get the new check with the 0.16.8 upgrade where their two check scripts are unchanged. Otherwise the upgrade says what to change.

**Cause:** corrected, not covered up. The checks now tell a newer release apart from a change to the packages.

**The one fault sent back is fixed:** the upgrade's own change to an app's scripts no longer counts as a change to its packages, so it passes its checks before being pushed.

**How to try it:** copy `packages/kits/starters/expo-app`, then run `npm ci` and `npm run verify`.

**Noticed**
- A phone app at the root of its repository has its own packages changed by every Kobble upgrade. That upgrade is then checked in full and can stop while Expo has a newer release out. This follows the agreed rule and was not tried.

## Proof

Not proven: promise 8.

1. A new phone app starts with the versions that fit that day and passes all its checks.
   - **Did:** Made an app with the function Kobble's setup calls (addProducts) and the real phone kit, npm and Expo, committed it, ran npm run verify.
   - **Mocked:** The setup coach's conversation: its making function was called directly, the setup page was not clicked through.
   - **Saw:** The making job ended done. verify passed: 41 tests, 'The package versions fit this Expo version', doctor 19/19.
   - **Verdict:** Proven
2. Without internet, making a phone app goes through and keeps the starter's versions.
   - **Did:** Made a second app the same way with the network cut off for the whole run, install and fit together.
   - **Saw:** The job ended done with no failed product; package.json kept the starter's versions (expo ~58.1.5, react-native 0.88.2).
   - **Verdict:** Proven: The packages were already cached on this computer; a first install with no cache needs internet, as before this change.
3. Existing phone apps get the new check with the upgrade, and the upgrade's own change passes the checks run before it is pushed.
   - **Did:** Made an app from the old starter on main (eight packages behind, its check failed), ran this branch's software-factory upgrade from 0.16.7, committed, and ran the pre-push check (verify --pushed).
   - **Mocked:** A made-up project from main's starter instead of a team's own app, and the upgrade run by command: Kobble's Upgrade button and the push itself were not used.
   - **Saw:** The two check scripts were changed and every check passed, including versions and doctor (19/19).
   - **Verdict:** Proven
4. A card that changes only a screen is not stopped by newer small releases; they are said.
   - **Did:** Changed one screen file on a branch of the upgraded old app and ran verify; also with a single package one release behind.
   - **Saw:** verify passed: 'Newer small releases are out. This change touches no package, so it passes', listing all eight; doctor 19/19.
   - **Verdict:** Proven
5. A card that adds or changes a package is checked in full.
   - **Did:** Added a package (dayjs) on an app with releases behind and ran deps:check and doctor.
   - **Saw:** deps:check exited 1 with 'This change touches the packages, so they are checked in full'; doctor failed on the versions.
   - **Verdict:** Proven
6. A package from another Expo version fails, whether the card touches packages or not.
   - **Did:** Installed expo-localization 57 in a new app; ran the checks on a screen-only change and again after adding a package.
   - **Saw:** Both times: 'These packages belong to another Expo version: expo-localization 57.0.2 (Expo expects ~58.0.5)', and adding a package exited 1.
   - **Verdict:** Proven
7. An old third-party package with the same major number fails a card that touches packages; other cards are only told by the versions check.
   - **Did:** Installed react-native-screens 4.23.0 and ran the checks on a screen-only change, then after adding a package.
   - **Saw:** Screen only: deps:check passed with the hint, though doctor still failed on a duplicate copy of that package. After adding a package: deps:check exited 1.
   - **Verdict:** Proven
8. The new checks work on Windows too.
   - **Verdict:** Not proven: There is no Windows computer here; everything was run on Linux.
   - **Look at:** A phone app's checks on a Windows computer
   - **Try it:** On Windows, make a phone app and run npm run verify in its folder.
   - **Should see:** Every check passes.

## Feature check limited

No Windows computer here. Not tried: the phone app's checks on Windows; on a Windows computer, make a phone app and run npm run verify in its folder.

## Next step

New and upgraded phone apps passed their checks here, and cards that change packages are still checked. Nobody has tried it on Windows: if it fails there, only the phone app's package check is affected.

<!-- software-factory:check {"promises":[{"promise":"A new phone app starts with the versions that fit that day and passes all its checks.","verdict":"proven","did":"Made an app with the function Kobble's setup calls (addProducts) and the real phone kit, npm and Expo, committed it, ran npm run verify.","saw":"The making job ended done. verify passed: 41 tests, 'The package versions fit this Expo version', doctor 19/19.","mocked":"The setup coach's conversation: its making function was called directly, the setup page was not clicked through.","doubts":[2,6]},{"promise":"Without internet, making a phone app goes through and keeps the starter's versions.","verdict":"proven","why":"The packages were already cached on this computer; a first install with no cache needs internet, as before this change.","did":"Made a second app the same way with the network cut off for the whole run, install and fit together.","saw":"The job ended done with no failed product; package.json kept the starter's versions (expo ~58.1.5, react-native 0.88.2).","doubts":[1]},{"promise":"Existing phone apps get the new check with the upgrade, and the upgrade's own change passes the checks run before it is pushed.","verdict":"proven","did":"Made an app from the old starter on main (eight packages behind, its check failed), ran this branch's software-factory upgrade from 0.16.7, committed, and ran the pre-push check (verify --pushed).","saw":"The two check scripts were changed and every check passed, including versions and doctor (19/19).","mocked":"A made-up project from main's starter instead of a team's own app, and the upgrade run by command: Kobble's Upgrade button and the push itself were not used.","doubts":[3,7]},{"promise":"A card that changes only a screen is not stopped by newer small releases; they are said.","verdict":"proven","did":"Changed one screen file on a branch of the upgraded old app and ran verify; also with a single package one release behind.","saw":"verify passed: 'Newer small releases are out. This change touches no package, so it passes', listing all eight; doctor 19/19."},{"promise":"A card that adds or changes a package is checked in full.","verdict":"proven","did":"Added a package (dayjs) on an app with releases behind and ran deps:check and doctor.","saw":"deps:check exited 1 with 'This change touches the packages, so they are checked in full'; doctor failed on the versions."},{"promise":"A package from another Expo version fails, whether the card touches packages or not.","verdict":"proven","did":"Installed expo-localization 57 in a new app; ran the checks on a screen-only change and again after adding a package.","saw":"Both times: 'These packages belong to another Expo version: expo-localization 57.0.2 (Expo expects ~58.0.5)', and adding a package exited 1."},{"promise":"An old third-party package with the same major number fails a card that touches packages; other cards are only told by the versions check.","verdict":"proven","did":"Installed react-native-screens 4.23.0 and ran the checks on a screen-only change, then after adding a package.","saw":"Screen only: deps:check passed with the hint, though doctor still failed on a duplicate copy of that package. After adding a package: deps:check exited 1.","doubts":[4,8]},{"promise":"The new checks work on Windows too.","verdict":"not-proven","why":"There is no Windows computer here; everything was run on Linux.","doubts":[5],"look_at":"A phone app's checks on a Windows computer","try_it":"On Windows, make a phone app and run npm run verify in its folder.","should_see":"Every check passes."}],"limited":"No Windows computer here. Not tried: the phone app's checks on Windows; on a Windows computer, make a phone app and run npm run verify in its folder.","next_step":{"answer":"safe","say":"New and upgraded phone apps passed their checks here, and cards that change packages are still checked. Nobody has tried it on Windows: if it fails there, only the phone app's package check is affected."}} -->

<!-- prettier-ignore-end -->
