import { type ExplorationPage, messageOf, post } from "@/api/client";
import type { oneAtATime } from "@/lib/one-at-a-time";

import type { ChatPictures } from "./chat-pictures";

// Send: the words said to the kobold, once. A second press before they
// arrived would say them again.
export function useSay({
  page,
  words,
  attached,
  pictures,
  once,
  onSaid,
  onRefused,
}: Readonly<{
  page: ExplorationPage;
  words: string;
  attached: string[];
  pictures: ChatPictures;
  once: ReturnType<typeof oneAtATime>;
  onSaid: () => void;
  onRefused: (problem: string | null) => void;
}>): () => void {
  return () => {
    const shown = pictures.pictures;
    once(() => {
      onRefused(null);
      return post("/api/kobble/explorations/say", {
        id: page.exploration.id,
        text: words,
        attached,
        ...(shown.length > 0 ? { pictures: shown } : {}),
      }).then(
        () => {
          pictures.sent(shown);
          onSaid();
        },
        (error: unknown) => {
          onRefused(messageOf(error));
        },
      );
    });
  };
}
