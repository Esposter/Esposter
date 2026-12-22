import type { Browser } from "playwright";

import { compareOutlineTimings } from "#src/services/engineProbe/compareOutlineTimings";
import { readProbePage } from "#src/services/engineProbe/readProbePage";
import { SOURCE_CONDITION } from "@esposter/configuration/constants";
import { getResultAsync, settleAll, withFinalizerAsync } from "@esposter/shared";
import { QualityTier } from "genshin-engine";
import { join } from "node:path";
import { chromium } from "playwright";
import { createServer, defaultClientConditions } from "vite";

const PAGE_ROOT = join(import.meta.dirname, "page");
// WebGPU and its unquantised timestamps, which headless Chromium leaves off
const BROWSER_ARGUMENTS = ["--enable-unsafe-webgpu", "--enable-webgpu-developer-features"];
const drawScene = async (browser: Browser, origin: string, quality: string, outlines: boolean) => {
  const page = await browser.newPage();
  return withFinalizerAsync(
    () => readProbePage(page, origin, outlines, quality),
    () => page.close(),
  );
};
const measureTier = async (
  browser: Browser,
  origin: string,
  quality: string,
  outlines: boolean,
  compareOutlines: boolean,
) =>
  compareOutlines
    ? compareOutlineTimings(quality, outlines, (enabled) => drawScene(browser, origin, quality, enabled))
    : drawScene(browser, origin, quality, outlines);
// Draws the engine's test scene in a headless browser and answers what its page measured
export const probeEngine = async (outlines: boolean, tier?: string, compareOutlines = false) => {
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
      const origin = server.resolvedUrls?.local[0] ?? "";
      const browser = await chromium.launch({ args: BROWSER_ARGUMENTS, channel: "msedge" });
      return withFinalizerAsync(
        async () => {
          if (tier !== "all") return measureTier(browser, origin, tier ?? QualityTier.High, outlines, compareOutlines);
          // Each tier needs the GPU to itself. Close its page before opening the next one.
          const reports = await settleAll(
            Object.values(QualityTier).map(
              (quality) => async () =>
                getResultAsync(() => measureTier(browser, origin, quality, outlines, compareOutlines)).match(
                  (report) => ({ ...report, tier: quality }),
                  (error) => ({ error: error.message, tier: quality }),
                ),
            ),
            1,
          );
          const failed = reports.filter((report) => "error" in report).map((report) => report.tier);
          return failed.length > 0 ? { error: `Failed tiers: ${failed.join(", ")}`, reports } : { reports };
        },
        () => browser.close(),
      );
    },
    () => server.close(),
  );
};
