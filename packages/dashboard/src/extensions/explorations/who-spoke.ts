// Whether Doodle's name stands over a message: only when somebody else spoke
// before it (the builder's old messages are Doodle's too).

type Spoken = { from: string };

const doodles = (from: string | undefined) =>
  from === "kobold" || from === "tinker";

export function namesDoodle(messages: Spoken[], at: number): boolean {
  return doodles(messages[at]?.from) && !doodles(messages[at - 1]?.from);
}
