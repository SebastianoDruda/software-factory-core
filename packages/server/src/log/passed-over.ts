// An error passed over on purpose still leaves a line: what Kobble went on
// without.

import { errorSaid, logEvent } from "@software-factory/core";

export const passedOver =
  (what: string, about: { project?: string; card?: number } = {}) =>
  (error: unknown): undefined => {
    logEvent({
      what: "passed-over",
      why: `${what}: ${errorSaid(error)}`,
      ...about,
    });
  };
