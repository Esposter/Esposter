import { SOURCE_CONDITION } from "@esposter/configuration/constants";
import { withFinalizerAsync } from "@esposter/shared";
import { join } from "node:path";
import { chromium } from "playwright";
import { createServer, defaultClientConditions } from "vite";

const PAGE_ROOT = join(import.meta.dirname, "page");
// WebGPU and its unquantised timestamps, which headless Chromium leaves off
const BROWSER_ARGUMENTS = ["--enable-unsafe-webgpu", "--enable-webgpu-developer-features"];
// Draws the engine's test scene in a headless browser and answers what its page measured
export const probeEngine = async (outlines: boolean, tier?: string) => {
  const server = await createServer({
    configFile: false,
    logLevel: "error",
    resolve: { conditions: [SOURCE_CONDITION, ...defaultClientConditions] },
    root: PAGE_ROOT,
    server: { port: 0 },
  });
  return withFinalizerAsync(
    async () => {
      await server.listen();
      const browser = await chromium.launch({ args: BROWSER_ARGUMENTS, channel: "msedge" });
      return withFinalizerAsync(
        async () => {
          const page = await browser.newPage();
          const errors: string[] = [];
          page.on("console", (message) => {
            if (message.type() === "error" || message.type() === "warning") errors.push(message.text());
          });
          const url = new URL(server.resolvedUrls?.local[0] ?? "");
          if (!outlines) url.searchParams.set("outlines", "false");
          if (tier !== undefined) url.searchParams.set("tier", tier);
          await page.goto(url.href, { waitUntil: "commit" });
          await page.waitForFunction(() => "probe" in window, undefined, { timeout: 120_000 });
          const result = await page.evaluate<Record<string, unknown>>("window.probe");
          return { ...result, messages: errors.slice(0, 5) };
        },
        () => browser.close(),
      );
    },
    () => server.close(),
  );
};
