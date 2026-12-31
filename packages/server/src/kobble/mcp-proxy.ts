// A browser's MCP server reached through the factory: every message passed
// on and its answer back, so that the factory can read them, or change them.
// A tool call that gets no answer is answered in words (mcp-failed.ts).

import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import type { AddressInfo } from "node:net";

import {
  type Call,
  type Failure,
  failureOf,
  givenUp,
  mustAnswer,
  toolCallOf,
} from "./mcp-failed.ts";

// What happens to one message: the body passed on; `answered` reads the
// answer; `change` rewrites it (the answer is then sent once, whole).
export type Passing = {
  body: Buffer;
  answered?: (said: string) => void;
  change?: (said: string) => string;
  // Where it goes, and with which headers, when not as it came.
  to?: URL;
  headers?: Record<string, string>;
  // Given the answer's headers; says which of them the client gets instead.
  heard?: (headers: Headers) => Record<string, string>;
  // When the signal aborts, the wait ends.
  signal?: AbortSignal;
  // Why it cannot be passed on: the call is never sent.
  unsent?: Error;
  // The words for a tool call that got no answer, when not the usual ones.
  failed?: (failure: Failure) => string | Promise<string>;
  // The message was answered, or given up on.
  over?: () => void;
};

export type McpProxy = { url: string; close: () => void };

type On = (
  body: Buffer,
  headers: Record<string, string>,
  // The request's HTTP method.
  method: string,
) => Passing | Promise<Passing>;

// Headers the proxy sets itself (the body is passed on as it comes).
const OWN_HEADERS = new Set([
  "host",
  "connection",
  "content-length",
  "content-encoding",
  "transfer-encoding",
  "keep-alive",
]);

// A path the proxy answers itself, never passed on.
export type Own = {
  path: string;
  answer: (body: Buffer) => Promise<string>;
};

export async function mcpProxy(
  target: URL,
  on: On,
  own?: Own,
): Promise<McpProxy> {
  const server = createServer((request, response) => {
    void (own && request.url === own.path
      ? answerItself(own, request, response)
      : pass(target, on, request, response));
  });
  await new Promise<void>((done) => {
    server.listen({ port: 0, host: "127.0.0.1" }, done);
  });
  const { port } = server.address() as AddressInfo;
  return {
    url: `http://127.0.0.1:${String(port)}${target.pathname}`,
    close: () => {
      server.closeAllConnections();
      server.close();
    },
  };
}

async function bodyOf(request: IncomingMessage): Promise<Buffer> {
  const pieces: Buffer[] = [];
  for await (const piece of request) pieces.push(piece as Buffer);
  return Buffer.concat(pieces);
}

async function answerItself(
  own: Own,
  request: IncomingMessage,
  response: ServerResponse,
): Promise<void> {
  try {
    response.end(await own.answer(await bodyOf(request)));
  } catch {
    response.writeHead(502);
    response.end();
  }
}

async function pass(
  target: URL,
  on: On,
  request: IncomingMessage,
  response: ServerResponse,
): Promise<void> {
  let passing: Passing | undefined;
  let call: Call | undefined;
  let sent = false;
  try {
    const body = await bodyOf(request);
    call = toolCallOf(body);
    passing = await on(body, headersOf(request), request.method ?? "GET");
    if (passing.unsent !== undefined) throw passing.unsent;
    passing.signal?.throwIfAborted();
    sent = true;
    await passTo(target, passing, call, request, response);
  } catch (error) {
    await givenUp(failureOf(error, sent), call, passing?.failed, response);
  } finally {
    passing?.over?.();
  }
}

async function passTo(
  target: URL,
  passing: Passing,
  call: Call | undefined,
  request: IncomingMessage,
  response: ServerResponse,
): Promise<void> {
  const answer = await send(target, passing, request);
  const headers = headersBack(answer, passing);
  // An error the browser explains itself is passed on as it is.
  const awaited = answer.ok ? call : undefined;
  const stream = answer.headers.get("content-type")?.includes("event-stream");
  // A tool's answer that is not a stream is sent whole: one cut off half way
  // could not be followed by words.
  if (passing.change || (awaited && !stream)) {
    await sendWhole(answer, headers, passing, awaited, response);
    return;
  }
  response.writeHead(answer.status, headers);
  const said = await passOn(answer, response, !!passing.answered || !!awaited);
  mustAnswer(said, awaited);
  response.end();
  passing.answered?.(said);
}

async function sendWhole(
  answer: Response,
  headers: Record<string, string>,
  passing: Passing,
  awaited: Call | undefined,
  response: ServerResponse,
): Promise<void> {
  const whole = await answer.text();
  mustAnswer(whole, awaited);
  const said = passing.change?.(whole) ?? whole;
  response.writeHead(answer.status, headers);
  response.end(said);
}

// The answer passed on piece by piece as it comes (a stream stays open),
// and kept when it is to be read.
async function passOn(
  answer: Response,
  response: ServerResponse,
  keep: boolean,
): Promise<string> {
  const said: Buffer[] = [];
  if (!answer.body) return "";
  for await (const chunk of answer.body) {
    const piece = Buffer.from(chunk);
    if (keep) said.push(piece);
    response.write(piece);
  }
  return Buffer.concat(said).toString();
}

// The message sent on.
function send(
  target: URL,
  passing: Passing,
  request: IncomingMessage,
): Promise<Response> {
  return fetch(new URL(request.url ?? "/", passing.to ?? target), {
    method: request.method ?? "GET",
    headers: { ...headersOf(request), ...passing.headers },
    ...(passing.body.length > 0 ? { body: new Uint8Array(passing.body) } : {}),
    ...(passing.signal ? { signal: passing.signal } : {}),
  });
}

// The answer's headers, as the client gets them.
function headersBack(
  answer: Response,
  passing: Passing,
): Record<string, string> {
  return { ...responseHeaders(answer), ...passing.heard?.(answer.headers) };
}

function headersOf(request: IncomingMessage): Record<string, string> {
  const headers: Record<string, string> = {};
  for (const [name, value] of Object.entries(request.headers))
    if (!OWN_HEADERS.has(name) && value !== undefined)
      headers[name] = Array.isArray(value) ? value.join(", ") : value;
  return headers;
}

function responseHeaders(answer: Response): Record<string, string> {
  const headers: Record<string, string> = {};
  answer.headers.forEach((value, name) => {
    if (!OWN_HEADERS.has(name)) headers[name] = value;
  });
  return headers;
}
