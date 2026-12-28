import { useState } from "react";

import { type ExplorationPage, messageOf, post } from "@/api/client";
import { oneAtATime } from "@/lib/one-at-a-time";

import type { ChatPictures } from "./chat-pictures";

// Send: the words said to the kobold, once. A second press before they
// arrived would say them again.
export function useSay({
  page,
  words,
  attached,
  pictures,
  onSaid,
  onRefused,
}: Readonly<{
  page: ExplorationPage;
  words: string;
  attached: string[];
  pictures: ChatPictures;
  onSaid: () => void;
  onRefused: (problem: string | null) => void;
}>): () => void {
  const [once] = useState(oneAtATime);
  return () => {
    once(() => {
      onRefused(null);
      return post("/api/kobble/explorations/say", {
        id: page.exploration.id,
        text: words,
        attached,
        ...(pictures.pictures.length > 0
          ? { pictures: pictures.pictures }
          : {}),
      }).then(
        () => {
          pictures.clear();
          onSaid();
        },
        (error: unknown) => {
          onRefused(messageOf(error));
        },
      );
    });
  };
}
