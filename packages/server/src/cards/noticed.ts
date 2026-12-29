// The line `card new --found-while` leaves on the card something was noticed
// on. An agent writes it while it builds, so it is nobody asking for more.

export const noticedComment = (made: number): string =>
  `Noticed while working on this: #${String(made)}.`;

export const isNoticedComment = (body: string): boolean =>
  /^Noticed while working on this: #\d+\.$/.test(body.trim());
