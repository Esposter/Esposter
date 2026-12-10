/* oxlint-disable sequential-loops/no-await-in-loop -- Each step reads the last: the loop polls the page's frame request
   on each interval until one arrives, so each poll waits on the one before it */
import type { Page } from "playwright";

import { FRAME_REQUEST_POLL_MS, FRAME_REQUEST_WAIT_MS } from "#src/services/genshinParity/shared/constants";

// Waits, in real time, for the page to have asked for a frame since its last step, and takes the request so the next
// Step is the one that fires it. Returns false when no frame was asked for within waitMs, which is a page with no frame to
// Wait for
export const waitForRequestedFrame = async (page: Page, waitMs = FRAME_REQUEST_WAIT_MS): Promise<boolean> => {
  for (let waitedMs = 0; waitedMs < waitMs; waitedMs += FRAME_REQUEST_POLL_MS) {
    if (await page.evaluate(() => window.parityFrameRequested === true)) {
      await page.evaluate(() => {
        window.parityFrameRequested = false;
      });
      return true;
    }
    await new Promise((resolve) => {
      setTimeout(resolve, FRAME_REQUEST_POLL_MS);
    });
  }
  return false;
};
