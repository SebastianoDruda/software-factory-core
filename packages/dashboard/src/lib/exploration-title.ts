// An exploration's title as the page shows it: one begun with only a picture
// or by voice has none yet, said in the page's language. So has one an earlier
// version called "New idea", until Doodle names it.

import { UNNAMED } from "../../../core/src/kobble/unnamed.ts";

export const titleShown = (
  title: string,
  words: (key: "explore.unnamed") => string,
): string =>
  title === UNNAMED || title === "New idea" ? words("explore.unnamed") : title;
