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
