import { SCENE_HEIGHT, SCENE_WIDTH } from "#src/services/genshinParity/scenes/constants";
import { PARITY_FRAME_MS, SETTLE_FRAMES } from "#src/services/genshinParity/shared/constants";
import { openParityPage } from "#src/services/genshinParity/shared/openParityPage";
import { waitForRequestedFrame } from "#src/services/genshinParity/shared/waitForRequestedFrame";
import { InvalidOperationError, Operation, withFinalizerAsync } from "@esposter/shared";
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";

// A scene's still on the parity page at the window's size, written to a file. It is drawn on the faked clock, moved a
// Frame at a time, so every run draws the same frames. Ready is reached at the scene's mount, which can come before its
// Renderer has drawn anything, so the still is shot after SETTLE_FRAMES frames, each drawn in turn and each waiting
// For the scene to ask for its frame, so a renderer still starting is waited for rather than shot blank
export const captureScene = async (screen: string, path: string): Promise<void> => {
  await mkdir(dirname(path), { recursive: true });
  const { close, page } = await openParityPage({
    height: SCENE_HEIGHT,
    isClockFaked: true,
    isFrameClockHeld: true,
    screen,
    width: SCENE_WIDTH,
  });
  await withFinalizerAsync(
    async () => {
      let expiredWaits = 0;
      /* oxlint-disable sequential-loops/no-await-in-loop -- Each step reads the last: frames move in turn */
      for (let frame = 0; frame < SETTLE_FRAMES; frame++) {
        if (!(await waitForRequestedFrame(page))) expiredWaits++;
        await page.evaluate((ms) => {
          window.parityStepFrameClock(ms);
        }, PARITY_FRAME_MS);
        await page.clock.runFor(PARITY_FRAME_MS);
      }
      /* oxlint-enable sequential-loops/no-await-in-loop */
      // A wait that expired is a frame the scene never asked for, so the still would show a frame that was not drawn
      if (expiredWaits > 0)
        throw new InvalidOperationError(
          Operation.Read,
          screen,
          `${expiredWaits} of ${SETTLE_FRAMES} frame waits expired before the scene asked for its frame`,
        );
      await page.screenshot({ animations: "disabled", path });
    },
    () => close(),
  );
};
