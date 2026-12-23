import type { Page } from "playwright";

import { WORLD_DRAW_TOLERANCE } from "#src/services/genshinParity/page/constants";
import { InvalidOperationError, Operation } from "@esposter/shared";

const SAMPLE_FRAMES = 30;
const REQUIRED_SAMPLES = 3;
const MAX_SAMPLES = 12;
// Use the range of the whole window so a slow ramp cannot pass as a series of small changes.
export const waitForStableDrawCalls = async (page: Page): Promise<number> => {
  const samples: number[] = [];
  for (let attempt = 0; attempt < MAX_SAMPLES; attempt++) {
    /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- One device: each sample owns the renderer's
       counters until its frames have finished, and overlapping samples would reset one another */
    const { drawCalls } = await page.evaluate((count) => window.benchScene(count), SAMPLE_FRAMES);
    samples.push(drawCalls);
    if (samples.length < REQUIRED_SAMPLES) continue;
    const low = Math.min(...samples);
    const high = Math.max(...samples);
    if (low > 0 && high - low <= low * WORLD_DRAW_TOLERANCE) return (low + high) / 2;
    samples.shift();
  }
  throw new InvalidOperationError(Operation.Read, "WorldScreen", "draw calls did not settle before timing");
};
