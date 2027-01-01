// A press that only asks the server: what went wrong is said, and the answer
// is whether it was accepted.

import { messageOf, post } from "@/api/client";

export const sendPost = (
  path: string,
  body: unknown,
  onSaid: (said: string) => void,
): Promise<boolean> =>
  post(`/api/kobble/signals/${path}`, body).then(
    () => true,
    (error: unknown) => {
      onSaid(messageOf(error));
      return false;
    },
  );
