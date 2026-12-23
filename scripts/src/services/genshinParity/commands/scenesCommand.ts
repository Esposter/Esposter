import type { SubCommandsDef } from "citty";

import { benchScreen } from "#src/services/genshinParity/page/benchScreen";
import { compareSceneCaptures } from "#src/services/genshinParity/scenes/compareSceneCaptures";
import {
  SCENE_HEIGHT,
  SCENE_MAX_MEAN_DIFFERENCE_PERCENT,
  SCENE_SCREENS,
  SCENE_WIDTH,
} from "#src/services/genshinParity/scenes/constants";
import { writeSceneBaseline } from "#src/services/genshinParity/scenes/writeSceneBaseline";
import { parseWholeCount } from "#src/services/shared/parseWholeCount";
import { defineCommand } from "citty";

// The scenes that draw on `vue-threejs-headless`, captured and benched as one set
const writeSceneCommand = defineCommand({
  meta: {
    description: "Write each scene's baseline from the build as it stands, which `scenes compare` is held to",
    name: "write",
  },
  run: async () => {
    for (const path of await writeSceneBaseline()) console.log(path);
  },
});

const compareSceneCommand = defineCommand({
  meta: { description: "Shoot each scene on the build as it stands and compare it with its baseline", name: "compare" },
  run: async () => {
    const comparisons = await compareSceneCaptures();
    // A scene with no bound of its own is held to none
    for (const { differingPixelPercent, meanAbsPercent, screen } of comparisons)
      console.log(
        `${screen}: mean ${meanAbsPercent.toFixed(4)}% of full scale (bound ${SCENE_MAX_MEAN_DIFFERENCE_PERCENT[screen] ?? 0}%), ${differingPixelPercent.toFixed(2)}% of pixels differ`,
      );
    const failures = comparisons.filter(
      ({ meanAbsPercent, screen }) => meanAbsPercent > (SCENE_MAX_MEAN_DIFFERENCE_PERCENT[screen] ?? 0),
    );
    if (failures.length > 0) {
      console.error(`past their bounds: ${failures.map(({ screen }) => screen).join(", ")}`);
      process.exitCode = 1;
    }
  },
});

const benchSceneCommand = defineCommand({
  args: {
    frames: { default: "600", description: "Frames to time per scene", type: "string" },
    warm: { default: "3000", description: "Milliseconds drawn before timing, while pipelines compile", type: "string" },
  },
  meta: { description: "Each scene's frame time, its main thread's share and its draw calls", name: "bench" },
  run: async ({ args }) => {
    for (const screen of SCENE_SCREENS) {
      console.log(`== ${screen} ==`);
      /* oxlint-disable-next-line sequential-loops/no-await-in-loop -- One device: one page is open at a time, and each
         screen's frames are timed on the one GPU */
      await benchScreen({
        frameCount: parseWholeCount(args.frames, "frames", 1),
        height: SCENE_HEIGHT,
        screen,
        warmMs: parseWholeCount(args.warm, "warm", 0),
        width: SCENE_WIDTH,
      });
    }
  },
});

export const scenesCommand: SubCommandsDef[string] = defineCommand({
  meta: {
    description: "The 3D scenes: their captures against their own baseline and their frame time",
    name: "scenes",
  },
  subCommands: { bench: benchSceneCommand, compare: compareSceneCommand, write: writeSceneCommand },
});
