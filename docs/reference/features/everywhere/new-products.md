# New products

[Knowledge base](../../../index.md) · [Reference](../../index.md) · [Features](../index.md)

**Type:** Reference · Answers: how is a new product made from its kit, and how does a phone app stay green when Expo releases?

## What it does

Each new product is a job the page shows while it works, in this order:

1. **Made:** its kit's starter is copied into the product's folder under
   the product's name, then the kit's own commands finish it (its packages
   installed); a kit without a starter makes it with the framework's
   generator. A phone app's packages are then fitted to the versions Expo
   expects that day (`npm run versions:fit`); without internet the
   starter's own stay, and making the app goes on. Where the starter lists its settings in `.env.example`, the
   product gets its `.env` as a copy of it. A folder that has code already
   is used as it is.
2. **Described,** once its code is there: `product.json` with the commands
   its kit finds in the code made (its `verify` check, how it starts, its
   world check), and the starter's `BLUEPRINT.md` (or a first one). What
   the starter brings is named too: a `prototype-world/` folder becomes the
   product's made-up `world`, and settings that name `DATABASE_NAME` give
   each working copy a database of its own
   (`"copyEnv": { "DATABASE_NAME": "<id>-{port:<id>}" }`).
3. **Formatted:** what the factory wrote is put in the shape of the
   product's own Prettier, with its settings, so the product's `verify`
   passes from the start.

Existing code is described the same way, without step 1, and nothing in
it is changed. Making comes before describing: the description would
make the folder, and the starter would never be copied.

## A small release of Expo stops no card

A phone app's `deps:check` and the version part of `doctor` ask Expo online
which versions fit today (`scripts/check-versions.cjs` in the app). A newer
small release is only said. It fails when the change touches the packages,
compared with the main branch, uncommitted work included: the packages
`package.json` names (its dependencies of every kind, `overrides` and
`expo.install.exclude`) or the lock file. A change to the scripts alone, as
the upgrade makes, does not count; without git nothing counts either.

A package from another Expo version always fails: another major number than
expected, or before 1.0 another minor one.

`npm run versions:fit` brings the packages to what Expo expects today. The
upgrade gives existing apps the same where their `deps:check` and `doctor`
are still as the starter wrote them, and otherwise says what to change.

## Where it lives and what is checked

Making products is `packages/server/src/create-products.ts`; each kit says
its own steps (`packages/kits/src/starters.ts`). Tests: making products
(`create-products.test.ts`), a phone app's version checks and fit with
stand-ins for Expo's two programs (`expo-versions.test.ts`), and their
upgrade (`upgrade-expo-versions.test.ts`).
