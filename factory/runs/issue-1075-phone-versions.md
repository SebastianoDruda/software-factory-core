# #1075 A new phone app passes its own checks

Card: https://github.com/danielplan/software-factory-core/issues/1075

## Plan and checks (agreed on the card)

- Starter's packages updated once: done.
- A new app's packages fitted after install: done (`installAndFitIn`).
- `deps:check` and doctor's version part fail only when the change touches
  package.json or the lock: done (`scripts/check-versions.cjs`).
- Upgrade changes unchanged scripts, else says what to change: done (0.16.8).

## Decisions and traps

- `expo install --fix` stops after installing `dependencies` because it cannot
  write expo-status-bar's config plugin into `app.config.ts`; devDependencies
  (jest-expo) are then never updated. So the fit writes package.json from
  `expo install --check --json` and runs `npm install`.
- "Another Expo version" = another major than expected (0.x: another minor).
- `EXPO_DOCTOR_SKIP_DEPENDENCY_VERSION_CHECK=1` leaves only doctor's version
  check out.
- A literal `expo-doctor` disappears from the scripts, so knip needs the
  literal `require.resolve`.

## Reach

- Kit `create` steps (`create-products.ts` runs them), kit tests.
- Existing phone apps: upgrade migration.
- `verify` of the starter and `starterCommands` call the same script names.

## Checked

- Kit and migration tests; real Expo: fit of the old starter, `verify` of a
  made app, screen-only / package.json / other-version cases, fit with no network.

## Feature check, round 1 (26 December): sent back

- Fault: the upgrade changes the app's `package.json` scripts, so its own
  pre-push `verify --pushed` checks the packages in full and fails on an app
  behind a small release.

### Journeys

1. **Make a phone app** (`addProducts` with the real kit, real npm and Expo):
   made and fitted; `npm run verify` passes. With no network (`unshare -rn`,
   npm cache warm): made, starter's versions stay.
2. **Card on an app behind:** screen only passes with the hint; `package.json`
   changed fails; another major fails both; old react-native-screens 4.23 is
   only said on a screen card (its duplicate copy still fails `doctor`).
3. **Upgrade an app made from main's starter** (eight behind): scripts changed,
   a later screen card passes `verify`; the upgrade's own branch fails it.

## Round 2: the upgrade's own change

- Fixed: "touches the packages" now means what `package.json` names (all
  dependency kinds, `overrides`, `expo.install.exclude`) or the lock file,
  not any change to `package.json`. So the upgrade's script change passes.
- Checked with real Expo: main's starter app, upgraded from 0.16.7, committed
  on a branch: `software-factory verify --pushed` passes (the earlier script
  fails on the same commit); a changed package still fails both checks.
