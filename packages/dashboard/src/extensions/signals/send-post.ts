// A press that only asks the server: what went wrong is said.

import { messageOf, post } from "@/api/client";

export const sendPost = (
  path: string,
  body: unknown,
  onSaid: (said: string) => void,
): Promise<void> =>
  post(`/api/kobble/signals/${path}`, body).then(
    () => undefined,
    (error: unknown) => {
      onSaid(messageOf(error));
    },
  );
