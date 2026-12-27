// Doodle's and the Expert's panels, each with the files that one works from,
// opened by their name in the chat. Doodle's also says what the shared memory
// has to say for information only.

import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { z } from "zod";

import { useRead } from "@/api/query";
import { agentFileSchema, AgentPanel } from "@/components/agent-panel";
import { KoboldHead, type KoboldHat } from "@/components/kobold-face";
import { memberOf } from "@/lib/kobolds";

import { memoryNoteSchema } from "../../../../core/src/kobble/memory-note.ts";

import { EXPERT } from "./expert/expert-face";
import { MemoryPanel } from "./memory-panel";
import { type Agent, OpenAgent } from "./open-agent.ts";

const agentsSchema = z.object({
  doodle: z.array(agentFileSchema),
  expert: z.array(agentFileSchema),
  memory: z.array(memoryNoteSchema).default([]),
});

const doodle = memberOf("explorer");

function useAgents() {
  const t = useTranslation().t;
  const agents: {
    id: Agent;
    name: string;
    about: string;
    hat: KoboldHat;
    color: string;
  }[] = [
    {
      id: "doodle",
      name: doodle.name,
      about: t("explore.agents.doodle"),
      hat: doodle.hat,
      color: doodle.color,
    },
    {
      id: "expert",
      name: t("explore.agents.expertName"),
      about: t("explore.agents.expert"),
      ...EXPERT,
    },
  ];
  return agents;
}

// The two panels, opened by the agent's name in the talk.
export function AgentPanels({ children }: Readonly<{ children: ReactNode }>) {
  const agents = useAgents();
  const [open, setOpen] = useState<Agent | null>(null);
  const { data } = useRead(
    open ? "/api/kobble/explorations/agents" : null,
    agentsSchema,
  );
  return (
    <OpenAgent value={setOpen}>
      {children}
      {agents.map((one) => (
        <AgentPanel
          key={one.id}
          face={<KoboldHead size={32} hat={one.hat} color={one.color} />}
          name={one.name}
          about={one.about}
          files={data?.[one.id] ?? []}
          open={open === one.id}
          onOpenChange={(now) => {
            setOpen(now ? one.id : null);
          }}
        >
          {one.id === "doodle" && <MemoryPanel notes={data?.memory ?? []} />}
        </AgentPanel>
      ))}
    </OpenAgent>
  );
}
