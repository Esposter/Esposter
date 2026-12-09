import { SCENE_HEIGHT, SCENE_WIDTH } from "#src/services/genshinParity/scenes/constants";
import { PARITY_FRAME_MS, SETTLE_FRAMES } from "#src/services/genshinParity/shared/constants";
import { openParityPage } from "#src/services/genshinParity/shared/openParityPage";
import { waitForRequestedFrame } from "#src/services/genshinParity/shared/waitForRequestedFrame";
import { withFinalizerAsync } from "@esposter/shared";
import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";

// A scene's still on the parity page at the window's size, written to a file. It is drawn on the faked clock, moved a
// Frame at a time, so every run draws the same frames. Ready is reached at the scene's mount, which can come before its
// Renderer has drawn anything, so the still is shot after SETTLE_FRAMES frames each drawn in turn, and each waits for the
// Scene to ask for its frame, so a renderer still starting is waited for rather than shot blank
export const captureScene = async (screen: string, path: string): Promise<void> => {
  await mkdir(dirname(path), { recursive: true });
  const { close, page } = await openParityPage({
    height: SCENE_HEIGHT,
    isClockFaked: true,
    screen,
    width: SCENE_WIDTH,
  });
  await withFinalizerAsync(
    async () => {
      /* oxlint-disable sequential-loops/no-await-in-loop -- Each frame is moved after the last has drawn */
      for (let frame = 0; frame < SETTLE_FRAMES; frame++) {
        await waitForRequestedFrame(page);
        await page.clock.runFor(PARITY_FRAME_MS);
      }
      /* oxlint-enable sequential-loops/no-await-in-loop */
      await page.screenshot({ animations: "disabled", path });
    },
    () => close(),
  );
};
