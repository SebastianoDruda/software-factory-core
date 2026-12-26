// A made-up screen reader in place of mobile-mcp: like it, it leaves a server
// of its own running, named in the folder it was told to keep it in.

import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const home = process.env.MOBILECLI_HOME ?? "";
const server = new McpServer({ name: "reader", version: "1" });

// Like the real one, it makes its folder again as it ends.
const SERVER = `
  process.on("SIGTERM", () => {
    setTimeout(() => {
      require("node:fs").mkdirSync(process.argv[1], { recursive: true });
      process.exit();
    }, 100);
  });
  process.send("ready");
  setTimeout(() => {}, 60000);
`;

server.registerTool(
  "where",
  { description: "Where it keeps it." },
  async () => {
    const left = spawn(process.execPath, ["-e", SERVER, home], {
      detached: true,
      stdio: ["ignore", "ignore", "ignore", "ipc"],
    });
    await new Promise((done) => left.once("message", done));
    left.disconnect();
    left.unref();
    if (home)
      writeFileSync(
        join(home, "daemon.pid"),
        JSON.stringify({ pid: left.pid }),
      );
    const said = JSON.stringify({ home, pid: left.pid });
    return { content: [{ type: "text" as const, text: said }] };
  },
);

await server.connect(new StdioServerTransport());
