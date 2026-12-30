// A browser that stops answering would hold its kobold for as long as it
// stays silent (#842). Every tool call reaches it through the factory and
// gets a limit: past it the call ends with a plain message, and the browser's
// server is killed and started again. The kobold keeps its conversation with
// it (the factory opens it again on the new server); the page is lost. A
// server found ended after a call failed is started again the same way
// (#1554): refused at once, every later call would fail like the first. An
// agent is told the limit before it starts: in the tools a call can run long
// in, and by the builder's prompt (browserLimitNote).

import {
  browserLimitNote,
  CALL_LIMIT_MS,
  restartable,
  type Running,
} from "./browser-restart.ts";
import { mcpProxy, type Passing } from "./mcp-proxy.ts";

export { browserLimitNote, type Running };

// The tools whose calls run as long as what they are asked to do.
const LONG_TOOLS = new Set([
  "browser_evaluate",
  "browser_run_code_unsafe",
  "browser_wait_for",
]);

type Message = { id?: unknown; method?: string };

// One page, read again and again: null when there was none to begin with.
export type PageReader = () => Promise<string | null>;

export async function limitedBrowser(
  start: () => Promise<Running>,
  limitMs: number = CALL_LIMIT_MS,
): Promise<{
  url: string;
  close: () => void;
  // Takes the page the client has open now, to read it from then on: the
  // one of the connection that used a tool last.
  watch: () => PageReader;
}> {
  const browser = restartable(start);
  const { server } = await browser.current();
  const sessions = sessionsKept(limitMs);
  const proxy = await mcpProxy(
    new URL(server.url),
    passedOn(browser, sessions, limitMs),
  );
  return {
    url: proxy.url,
    close: () => {
      proxy.close();
      browser.close();
    },
    watch: () => {
      const chosen = sessions.lastUsed(browser.number());
      return async () => {
        if (!chosen) return null;
        const now = await browser.current();
        if (now.number !== chosen.number)
          throw unread("it was restarted, and the page is lost");
        const id = await chosen.id();
        if (!id) throw unread("the connection to it has ended");
        return await snapshotOf(now.server.url, id, limitMs);
      };
    },
  };
}

// What happens to one of the client's messages.
function passedOn(
  browser: ReturnType<typeof restartable>,
  sessions: ReturnType<typeof sessionsKept>,
  limitMs: number,
) {
  return async (
    body: Buffer,
    headers: Record<string, string>,
    verb: string,
  ): Promise<Passing> => {
    const message = messageOf(body);
    const tool = message.method === "tools/call" && message.id !== undefined;
    let number = browser.number();
    let passing: Passing;
    try {
      const now = await browser.current();
      number = now.number;
      passing = await sessions.passing(headers["mcp-session-id"], {
        body,
        method: message.method,
        url: now.server.url,
        number,
      });
    } catch (error) {
      if (!tool) throw error;
      return {
        body,
        unsent: error as Error,
        failed: (failure) => browser.failed(number, failure),
      };
    }
    // The client ends its connection: its page is never picked again.
    if (verb === "DELETE") sessions.ended(headers["mcp-session-id"]);
    if (message.method === "tools/list")
      return { ...passing, change: (said) => limitTold(said, limitMs) };
    return tool ? { ...passing, ...browser.limited(number, limitMs) } : passing;
  };
}

// The accessibility snapshot of the client's page, asked in its own session,
// so the page stays open as it is.
async function snapshotOf(
  url: string,
  session: string,
  limitMs: number,
): Promise<string | null> {
  const answer = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      [SESSION]: session,
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: `look-${String(Date.now())}`,
      method: "tools/call",
      params: { name: "browser_snapshot", arguments: {} },
    }),
    signal: AbortSignal.timeout(limitMs),
  });
  return pageSaid(answer.status, await answer.text());
}

// What the browser says the page holds. A browser that cannot say it (a
// session it no longer knows, a dialog in the way) is never taken for the
// page: words would seem to have gone.
function pageSaid(status: number, said: string): string | null {
  if (status >= 400) throw unread(`it answered ${String(status)}: ${said}`);
  const { result, error } = JSON.parse(jsonOf(said)) as {
    result?: { content?: { text?: string }[]; isError?: boolean };
    error?: { message?: string };
  };
  const text = result?.content?.map((one) => one.text ?? "").join("\n");
  if (error || result?.isError) throw unread(error?.message ?? text ?? "");
  return text ?? null;
}

function unread(why: string): Error {
  const plain = why.replace("### Error", "").replace(/\s+/g, " ").trim();
  return new Error(`the browser says: ${plain.slice(0, 500)}`);
}

// The message in an answer: an event of a stream, or plain JSON.
function jsonOf(said: string): string {
  return /^data: (.*)$/m.exec(said)?.[1] ?? said;
}

// The list of tools, with the limit said in those a call can run long in.
function limitTold(said: string, limitMs: number): string {
  const json = jsonOf(said);
  let read: { result?: { tools?: { name: string; description?: string }[] } };
  try {
    read = JSON.parse(json) as typeof read;
  } catch {
    return said;
  }
  for (const tool of read.result?.tools ?? [])
    if (LONG_TOOLS.has(tool.name))
      tool.description = `${tool.description ?? ""}\n\n${browserLimitNote(limitMs)}`;
  return said.replace(json, () => JSON.stringify(read));
}

function messageOf(body: Buffer): Message {
  try {
    return JSON.parse(body.toString()) as Message;
  } catch {
    return {};
  }
}

const SESSION = "mcp-session-id";

// A conversation the client has with the browser: its first words, the
// session it has on the server of that number, and when it last used a tool
// (counted over all of them; 0: never).
type Session = {
  hello: Buffer;
  number: number;
  id: Promise<string>;
  used: number;
};

// The session that used a tool last, on the server of that number. Its `id`
// is null once it has ended.
function lastUsedOf(kept: Map<string, Session>, number: number) {
  const [last] = [...kept]
    .filter(([, one]) => one.number === number && one.used > 0)
    .sort(([, a], [, b]) => b.used - a.used);
  if (!last) return null;
  const [asked, session] = last;
  return {
    number,
    id: async () => (kept.has(asked) ? await session.id : null),
  };
}

// The client keeps the session id it was first given; a restarted server
// does not know it, so the factory says the first words again and passes
// each message on under the new one.
function sessionsKept(limitMs: number) {
  const kept = new Map<string, Session>();
  let uses = 0;
  return {
    lastUsed: (number: number) => lastUsedOf(kept, number),
    ended(asked: string | undefined) {
      if (asked) kept.delete(asked);
    },
    async passing(
      asked: string | undefined,
      message: {
        body: Buffer;
        method: string | undefined;
        url: string;
        number: number;
      },
    ): Promise<Passing> {
      const { body, method, number } = message;
      const to = new URL(message.url);
      if (!asked && method === "initialize")
        return {
          body,
          to,
          heard: (answer) => {
            const id = answer.get(SESSION);
            if (id)
              kept.set(id, {
                hello: body,
                number,
                id: Promise.resolve(id),
                used: 0,
              });
            return {};
          },
        };
      const session = asked ? kept.get(asked) : undefined;
      if (!asked || !session) return { body, to };
      if (session.number !== number) {
        session.number = number;
        // Its page went with the old server: no wait reads it until it is
        // used again.
        session.used = 0;
        session.id = openAgain(to, session.hello, limitMs);
        session.id.catch(() => {
          session.number = -1;
        });
      }
      if (method === "tools/call") session.used = ++uses;
      return {
        body,
        to,
        headers: { [SESSION]: await session.id },
        heard: (answer): Record<string, string> =>
          answer.has(SESSION) ? { [SESSION]: asked } : {},
      };
    },
  };
}

async function openAgain(
  url: URL,
  hello: Buffer,
  limitMs: number,
): Promise<string> {
  const say = async (body: string, session: Record<string, string>) => {
    const answer = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        ...session,
      },
      body,
      signal: AbortSignal.timeout(limitMs),
    });
    await answer.text();
    return answer;
  };
  const id = (await say(hello.toString(), {})).headers.get(SESSION);
  if (!id) throw new Error("The restarted browser opened no session.");
  await say(
    JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }),
    { [SESSION]: id },
  );
  return id;
}
