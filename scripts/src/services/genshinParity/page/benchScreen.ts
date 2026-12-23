import type { ParityPageOptions } from "#src/models/genshinParity/shared/ParityPageOptions";
import type { SceneBench } from "genshin-world/parity/models/SceneBench";

import { WORLD_DRAW_TOLERANCE } from "#src/services/genshinParity/page/constants";
import { getQuantile } from "#src/services/genshinParity/page/getQuantile";
import { waitForStableDrawCalls } from "#src/services/genshinParity/page/waitForStableDrawCalls";
import { PARITY_READY_TIMEOUT_MS } from "#src/services/genshinParity/shared/constants";
import { openParityPage } from "#src/services/genshinParity/shared/openParityPage";
import { InvalidOperationError, Operation, withFinalizerAsync } from "@esposter/shared";

declare global {
  interface Window {
    benchScene: (frameCount: number) => Promise<SceneBench>;
  }
}
// A scene's cost on the parity page, warmed until its pipelines have compiled: its frame time's median, its slow
// Tenth's and its slowest, against the main thread's busy time a frame, which tells a scene held up on the CPU from one
// Held up on the GPU; then the renderer's passes, draw calls and triangles a frame, and the pipelines, geometries and
// Textures it keeps, which a second bench of a leaking scene reads higher, and the objects drawn by kind
export const benchScreen = async ({
  frameCount,
  warmMs,
  ...options
}: { frameCount: number; warmMs: number } & ParityPageOptions): Promise<SceneBench> => {
  const { close, page } = await openParityPage({ ...options, isFrameRateUnlimited: true });
  return withFinalizerAsync(
    async () => {
      // Ready is reached at the screen's mount, before its scene has mounted its renderer, so the warm waits for the
      // Scene
      await page.waitForFunction(() => window.checkSceneRendered?.() === true, undefined, {
        timeout: PARITY_READY_TIMEOUT_MS,
      });
      await page.waitForTimeout(warmMs);
      const warmDraws = options.screen === "WorldScreen" ? await waitForStableDrawCalls(page) : undefined;
      const session = await page.context().newCDPSession(page);
      await session.send("Performance.enable");
      const readTaskSeconds = async (): Promise<number> => {
        const { metrics } = await session.send("Performance.getMetrics");
        return metrics.find(({ name }) => name === "TaskDuration")?.value ?? 0;
      };
      const measure = async (baseline: number | undefined) => {
        const startTaskSeconds = await readTaskSeconds();
        const bench = await page.evaluate((count) => window.benchScene(count), frameCount);
        const taskMs = ((await readTaskSeconds()) - startTaskSeconds) * 1000;
        const isStable =
          baseline === undefined || Math.abs(bench.drawCalls - baseline) <= baseline * WORLD_DRAW_TOLERANCE;
        return { bench, isStable, taskMs };
      };
      let reading = await measure(warmDraws);
      if (!reading.isStable) {
        console.info("WorldScreen draw calls changed during timing. Waiting for a fresh sample.");
        const retryDraws = await waitForStableDrawCalls(page);
        reading = await measure(retryDraws);
        if (!reading.isStable)
          throw new InvalidOperationError(
            Operation.Read,
            options.screen,
            `draw calls changed during timing from ${retryDraws.toFixed(1)} to ${reading.bench.drawCalls.toFixed(1)}`,
          );
      }
      const { bench, taskMs } = reading;
      const sorted = bench.intervals.toSorted((firstInterval, secondInterval) => firstInterval - secondInterval);
      const median = getQuantile(sorted, 0.5);
      console.log(
        `frame ${median.toFixed(2)} ms median (${(1000 / median).toFixed(0)} fps), ${getQuantile(sorted, 0.9).toFixed(2)} slowest tenth, ${(sorted.at(-1) ?? 0).toFixed(2)} slowest`,
      );
      console.log(`main thread ${(taskMs / frameCount).toFixed(1)} ms busy a frame`);
      console.log(
        `${bench.frameCalls.toFixed(0)} passes, ${bench.drawCalls.toFixed(0)} draw calls, ${(bench.triangles / 1000).toFixed(0)}k triangles a frame`,
      );
      console.log(
        Object.entries(bench.kindCounts)
          .toSorted(([, firstCount], [, secondCount]) => secondCount - firstCount)
          .map(([kind, count]) => `${count} ${kind}`)
          .join(", "),
      );
      console.log(`${bench.programs} pipelines, ${bench.geometries} geometries, ${bench.textures} textures kept`);
      return bench;
    },
    () => close(),
  );
};
