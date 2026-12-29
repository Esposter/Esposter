import type { CrossingReading } from "#src/models/genshinParity/page/CrossingReading";
import type { ScreenCrossing } from "#src/models/genshinParity/ScreenCrossing";
import type { LoadBench } from "genshin-world/parity/models/LoadBench";
import type { Page } from "playwright";

import { PARITY_READY_TIMEOUT_MS } from "#src/services/genshinParity/shared/constants";
import { LOAD_STEP_MEASURE_PREFIX } from "genshin-world/definitions";

// How long after a crossing settles its last long frames are handed over
const LONG_FRAME_HANDOVER_MS = 1000;

declare global {
  interface Window {
    benchLoad: (from: number) => LoadBench;
    setScreenProps: (screenProps: Record<string, unknown>) => void;
  }
}
// A ready screen moved to its crossing's props, read once the step its crossing settles on is measured after the move:
// The milliseconds from the move to that measure's end, then the page's load bench from the move, with the frame that
// Draws what arrived in it
export const crossScreen = async (page: Page, { settleStep, toProps }: ScreenCrossing): Promise<CrossingReading> => {
  const since = await page.evaluate((props) => {
    const start = performance.now();
    window.setScreenProps(props);
    return start;
  }, toProps);
  const settled = await page.waitForFunction(
    ([name, start]) => {
      // A step under way as the screen moved is extended by what arrives after, so it is its end that is read
      const measure = performance
        .getEntriesByName(name, "measure")
        .find(({ duration, startTime }) => startTime + duration >= start);
      return measure && measure.startTime + measure.duration - start;
    },
    [`${LOAD_STEP_MEASURE_PREFIX}${settleStep}`, since] as const,
    { timeout: PARITY_READY_TIMEOUT_MS },
  );
  const settledMs = (await settled.jsonValue()) ?? 0;
  // A long frame is handed over only once the screen has shown it, which the frame that draws what arrived is late to
  await page.evaluate(async (delay) => {
    const { promise, resolve } = Promise.withResolvers<void>();
    setTimeout(resolve, delay);
    await promise;
  }, LONG_FRAME_HANDOVER_MS);
  const bench = await page.evaluate((start) => window.benchLoad(start), since);
  return { bench, settledMs };
};
