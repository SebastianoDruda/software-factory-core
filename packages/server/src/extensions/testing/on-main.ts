// What a test on the app as it is now takes from it and tells back: the
// made-up sign-in, and that it could not be used. A prototype has a pretend
// backend of its own.

import type { PersonaTest } from "@software-factory/core";

import type { TestOptions } from "./runs.ts";

type Tested = Pick<PersonaTest, "on" | "product">;

export function signInOf(options: TestOptions, test: Tested) {
  return test.on === "main"
    ? options.signIn?.(test.product ?? null)
    : undefined;
}

// Testing's page says so.
export function unusable(
  options: TestOptions,
  test: Tested,
  state: "broken" | "no-sign-in",
  why: string | null,
): void {
  if (test.on === "main") options.unusable?.(test.product ?? null, state, why);
}
