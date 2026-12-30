// A pretend browser server for the tests of what stands in front of the real
// one (browser-limit.ts), and what a test says to it.

import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import type { AddressInfo } from "node:net";

import type { Running } from "../src/kobble/browser-limit.ts";
import { call } from "./mcp-call.ts";

type Said = {
  id?: number;
  method?: string;
  params?: { name?: string; arguments?: { url?: string; cut?: boolean } };
};

async function bodyOf(request: IncomingMessage): Promise<Said> {
  let text = "";
  for await (const piece of request) text += String(piece);
  return JSON.parse(text || "{}") as Said;
}

const LISTED = [
  { name: "browser_run_code_unsafe", description: "Run code." },
  { name: "browser_click", description: "Click." },
];

// The answers that never get their result.
function broken(
  name: string | undefined,
  request: IncomingMessage,
  response: ServerResponse,
): boolean {
  if (name === "no_result") response.end();
  else if (name === "cut_late")
    response.write('event: message\ndata: {"jsonrpc":', () => {
      request.socket.destroy();
    });
  else return false;
  return true;
}

function snapshot(
  response: ServerResponse,
  id: number,
  page: string | null | undefined,
) {
  const result = {
    isError: !page,
    content: [{ type: "text", text: page ?? "### Error\nNo page to read" }],
  };
  response.end(`data: ${JSON.stringify({ jsonrpc: "2.0", id, result })}\n\n`);
}

// The tool "separator" answers a text that holds U+2028.
const textOf = (name: string | undefined, number: number) =>
  name === "separator" ? "first\u2028second" : `browser ${String(number)}`;

// A pretend browser: it names itself in every answer, knows only the
// sessions it opened and has not ended, and never answers the tool "hang".
// Each session has a page of its own, opened by "browser_navigate"; without
// one, the browser cannot say what its page holds. The tools "cut",
// "cut_late" and "no_result" get no answer: the connection is cut before or
// in the middle of it, or it ends empty. "die" ends the server during the call.
export async function pretend(
  number: number,
  ended: number[],
  asked_for: string[] = [],
): Promise<Running> {
  const sessions = new Map<string, string | null>();
  let opened = 0;
  // Opens, checks or ends the request's session; false once answered.
  const inSession = (
    request: IncomingMessage,
    response: ServerResponse,
    said: Said,
  ) => {
    const asked = request.headers["mcp-session-id"];
    if (said.method === "initialize") {
      const id = `session-${String(number)}-${String(++opened)}`;
      sessions.set(id, null);
      response.setHeader("mcp-session-id", id);
    } else if (typeof asked !== "string" || !sessions.has(asked)) {
      response.writeHead(404).end();
      return false;
    } else response.setHeader("mcp-session-id", asked);
    if (request.method === "DELETE") {
      sessions.delete(String(asked));
      response.writeHead(200).end();
      return false;
    }
    return true;
  };
  const server = createServer((request, response) => {
    void bodyOf(request).then((said) => {
      const asked = request.headers["mcp-session-id"];
      if (!inSession(request, response, said)) return;
      if (said.id === undefined) {
        response.writeHead(202).end();
        return;
      }
      const { name, arguments: args } = said.params ?? {};
      if (name) asked_for.push(name);
      if (name === "die") end();
      if (name === "cut") request.socket.destroy();
      if (name === "die" || name === "cut") return;
      response.writeHead(200, { "content-type": "text/event-stream" });
      response.flushHeaders();
      if (broken(name, request, response)) return;
      if (name === "browser_navigate" && args?.url)
        sessions.set(String(asked), args.url);
      if (name === "browser_snapshot") {
        snapshot(response, said.id, sessions.get(String(asked)));
        return;
      }
      if (name === "hang") return;
      if (name === "browser_take_screenshot") {
        if (args?.cut) request.socket.destroy();
        return;
      }
      const answer = {
        jsonrpc: "2.0",
        id: said.id,
        result:
          said.method === "tools/list"
            ? { tools: LISTED }
            : {
                content: [{ type: "text", text: textOf(name, number) }],
              },
      };
      response.end(`event: message\ndata: ${JSON.stringify(answer)}\n\n`);
    });
  });
  await new Promise<void>((done) => {
    server.listen({ port: 0, host: "127.0.0.1" }, done);
  });
  const end = () => {
    ended.push(number);
    server.closeAllConnections();
    server.close();
  };
  const { port } = server.address() as AddressInfo;
  return { url: `http://127.0.0.1:${String(port)}/mcp`, close: end, kill: end };
}

export const tool = (id: number, name: string) => ({
  id,
  method: "tools/call",
  params: { name },
});

export const connect = async (url: string) =>
  (await call(url, "", { id: 1, method: "initialize" })).id;

export const open = (url: string, session: string, page: string) =>
  call(url, session, {
    id: 2,
    method: "tools/call",
    params: { name: "browser_navigate", arguments: { url: page } },
  });

export const end = (url: string, session: string) =>
  fetch(url, { method: "DELETE", headers: { "mcp-session-id": session } });
