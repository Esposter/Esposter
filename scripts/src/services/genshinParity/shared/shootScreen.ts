import type { ShootOptions } from "#src/models/genshinParity/shared/ShootOptions";

import { ParityMotion } from "#src/models/genshinParity/shared/ParityMotion";
import { SCENE_SCREENS } from "#src/services/genshinParity/scenes/constants";
import { SHOTS_DIRECTORY } from "#src/services/genshinParity/shared/constants";
import { getShotPath } from "#src/services/genshinParity/shared/getShotPath";
import { openParityPage } from "#src/services/genshinParity/shared/openParityPage";
import { withFinalizerAsync } from "@esposter/shared";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";

// The parity page's screen shot at the reference's pixel size. With times, the motion named (the entry, or the
// Fixture's motion props) is held at each one in turn, so it is shot frame by frame at exact moments rather than raced
export const shootScreen = async ({
  motion = ParityMotion.Props,
  name,
  pointer,
  screen,
  timesMs = [],
  ...options
}: ShootOptions): Promise<string[]> => {
  await mkdir(SHOTS_DIRECTORY, { recursive: true });
  // A still is the fixture's first state; shooting at times asks the page to hold the motion it names A scene's still
  // Is drawn on the faked clock, moved a frame at a time, so its frames are the same on every run: on a Real clock the
  // Scene's glide, its temporal resolve and its idle work land on different frames each time. A motion is Shot at the
  // Moments the caller sets, on the page's own clock
  const { close, page } = await openParityPage({
    ...options,
    isClockFaked: SCENE_SCREENS.includes(screen) && timesMs.length === 0,
    motion: timesMs.length > 0 ? motion : undefined,
    screen,
  });
  const paths = await withFinalizerAsync(
    async () => {
      const shotPaths: string[] = [];
      if (pointer) await page.mouse.move(...pointer);
      if (timesMs.length === 0) {
        const path = getShotPath(name ?? screen);
        await page.screenshot({ animations: "disabled", path });
        shotPaths.push(path);
      }

      for (const timeMs of timesMs) {
        /* oxlint-disable sequential-loops/no-await-in-loop -- One device: one page is paused at one time and shot
           before the next, in order, since the shot belongs to the time just set, before the next one is */
        await page.evaluate((currentTime) => {
          for (const animation of window.document.getAnimations()) {
            animation.pause();
            animation.currentTime = currentTime;
          }
        }, timeMs);
        const path = join(SHOTS_DIRECTORY, `${screen}.${motion}@${timeMs}.png`);
        await page.screenshot({ path });
        shotPaths.push(path);
        // oxlint-enable sequential-loops/no-await-in-loop
      }

      return shotPaths;
    },
    () => close(),
  );
  return paths;
};
