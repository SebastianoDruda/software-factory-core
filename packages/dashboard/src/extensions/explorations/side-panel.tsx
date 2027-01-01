// The panel beside the board: the chat (talk-panel.tsx), with no header over
// it (who speaks stands in the chat). The plan opens from the top bar (plan-dialog.tsx).

import type { ExplorationPage } from "@/api/client";

import { ChatTab, type TalkDraft, useTalkDraft } from "./talk-panel";

export function TalkPanel({
  page,
  kept,
  attached,
  about,
  onDropAbout,
  onSent,
  onDetach,
}: Readonly<{
  page: ExplorationPage;
  // What is typed, when it is kept outside; else it is kept here.
  kept?: TalkDraft;
  attached: string[];
  about?: string | null;
  onDropAbout?: () => void;
  onSent: () => void;
  onDetach: (thing: string) => void;
}>) {
  const own = useTalkDraft();
  const draft = kept ?? own;
  const open = page.exploration.status === "exploring";
  return (
    // Narrow, the panel sits below the board and leaves it room: a question
    // answered on the board is seen there too.
    <aside className="flex min-h-0 w-[23rem] flex-none flex-col border-l border-border bg-card max-lg:h-[55%] max-lg:w-full max-lg:border-t max-lg:border-l-0">
      <ChatTab
        page={page}
        draft={draft}
        open={open}
        attached={attached}
        about={about}
        onDropAbout={onDropAbout}
        onSent={onSent}
        onDetach={onDetach}
      />
    </aside>
  );
}
