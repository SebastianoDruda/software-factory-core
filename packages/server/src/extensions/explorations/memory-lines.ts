// What the shared memory adds to one turn of Doodle's (memory/agents.ts),
// and, once it is answered, what Kobble says about it: put under Doodle's
// answer (a message of its own when it said nothing), where the page words
// it for the person.

import type { Talk } from "../../coach/talk.ts";
import { memoryTurn } from "../../memory/agents.ts";

// Taken before the turn begins.
export function memoryInTurn(project: string, talk: Talk) {
  const { words, shown } = memoryTurn(project);
  const from = talk.messages.length;
  const say = (): void => {
    const memory = shown();
    if (memory.length === 0) return;
    const at = talk.messages.findLastIndex(
      (one, index) => index >= from && one.from === "coach",
    );
    if (at < 0) talk.post({ from: "coach", text: "", memory });
    else
      talk.rewrite(
        (one) => one === talk.messages[at],
        (one) => ({ ...one, memory }),
      );
  };
  return { words, say };
}
