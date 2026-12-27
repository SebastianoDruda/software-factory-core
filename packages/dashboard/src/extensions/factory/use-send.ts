// Sending an answer on a stuck card: the key of the ready one on its way
// (none for words).

import { useState } from "react";

import { messageOf, post } from "@/api/client";

export function useSend(number: number, onSent: () => void) {
  const [sending, setSending] = useState<{ key: string | null } | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const send = (text: string, key: string | null) => {
    setSending({ key });
    setProblem(null);
    post("/api/work/answer", { number, text }).then(
      onSent,
      (error: unknown) => {
        setSending(null);
        setProblem(messageOf(error));
      },
    );
  };
  return { sending, problem, send };
}
