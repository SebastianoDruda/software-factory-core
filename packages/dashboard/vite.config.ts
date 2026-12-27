import { fileURLToPath } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

import { docsExamples } from "./docs-examples.ts";

// The factory's server (packages/server) serves the build on
// http://localhost:4300. `npm run dev` serves the sources on 4301 and sends
// the data requests to a running server: on 4300, or on KOBBLE_API_PORT
// (a working copy's own server, packages/dashboard/product.json). With
// KOBBLE_BUILT_PAGE (Try it, `tryBuilt` there) its address passes everything
// on to that server, which serves the page it built at its start: what is
// looked at is what a release has.
const server = `http://127.0.0.1:${process.env.KOBBLE_API_PORT ?? "4300"}`;
export default defineConfig({
  plugins: [react(), tailwindcss(), docsExamples()],
  // The voice's workers (speech model, Piper) load their parts as modules.
  worker: { format: "es" },
  // Served from this computer, so bigger files are fine.
  build: { chunkSizeWarningLimit: 1500 },
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  server: {
    host: "127.0.0.1",
    port: 4301,
    strictPort: true,
    proxy: process.env.KOBBLE_BUILT_PAGE ? { "/": server } : { "/api": server },
  },
});
