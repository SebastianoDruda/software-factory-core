// Doodle's small face and name over what it says, only when somebody else
// spoke before: the chat has no header, so it is always clear who speaks.

import { KoboldHead } from "@/components/kobold-face";
import { memberOf } from "@/lib/kobolds";

import { AgentName } from "./agent-name";

const doodle = memberOf("explorer");

export function DoodleName() {
  return (
    <span className="flex items-center gap-1.5">
      <KoboldHead size={20} hat={doodle.hat} color={doodle.color} />
      <AgentName agent="doodle" className="text-[13px] font-semibold">
        {doodle.name}
      </AgentName>
    </span>
  );
}
