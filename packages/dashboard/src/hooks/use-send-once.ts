import { useState } from "react";

import { oneAtATime } from "@/lib/one-at-a-time";

// `oneAtATime` for a box: also says whether its send is still on the way,
// so Send can be dimmed until then.
export function useSendOnce(): [
  boolean,
  (send: () => Promise<unknown>) => void,
] {
  const [once] = useState(oneAtATime);
  const [sending, setSending] = useState(false);
  return [
    sending,
    (send) => {
      once(() => {
        setSending(true);
        return send().finally(() => {
          setSending(false);
        });
      });
    },
  ];
}
