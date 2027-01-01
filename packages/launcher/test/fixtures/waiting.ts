// What the launcher's tests wait with: a free port, and a light to change.
export { freePort } from "../../../../scripts/test-ports.ts";

// Measured with a clock a test cannot stop by mocking Date.
export async function until(check: () => boolean, ms = 5000): Promise<void> {
  const end = performance.now() + ms;
  while (!check()) {
    if (performance.now() > end) throw new Error("waited too long");
    await new Promise((done) => setTimeout(done, 50));
  }
}
