/* oxlint-disable sequential-loops/no-await-in-loop -- Order is the contract: each frame lands after the one before it,
   so the frames are waited on in turn; Each step reads the last: each capture is taken once the frames before it have
   settled */
import { SETTLE_FRAME_COUNT } from "#src/services/constants";

// The locator's screenshot as base64, which is all the guard compares
interface ScreenshotLocator {
  screenshot: (options: { base64: true }) => Promise<{ base64: string }>;
}
// The update path's guard, which both visual suites run before they write an image: a render whose captures change over
// Frames is not one frame of the screen, and an image of it would be whichever frame the matcher's first stable pair
// Landed on. It throws, naming the case, so the case fails and its image is not written
export const assertSettledRender = async (locator: ScreenshotLocator, name: string): Promise<void> => {
  const first = await locator.screenshot({ base64: true });
  // Each of three later captures is compared with the first, after its frames have passed
  for (let capture = 0; capture < 3; capture++) {
    for (let frame = 0; frame < SETTLE_FRAME_COUNT; frame++)
      await new Promise((resolve) => {
        requestAnimationFrame(resolve);
      });
    const later = await locator.screenshot({ base64: true });
    if (later.base64 !== first.base64)
      /* oxlint-disable-next-line error-handling/no-bare-error -- runtime: genshin-interface does not depend on
         @esposter/shared */
      throw new Error(
        `${name}: its render changed within ${(capture + 1) * SETTLE_FRAME_COUNT} frames, so an image of it would be one frame of it`,
      );
  }
};
