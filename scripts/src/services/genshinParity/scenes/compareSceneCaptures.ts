import type { SceneDifference } from "#src/services/genshinParity/scenes/readSceneDifference";

import { captureScene } from "#src/services/genshinParity/scenes/captureScene";
import {
  SCENE_BASELINE_DIRECTORY,
  SCENE_CURRENT_DIRECTORY,
  SCENE_SCREENS,
} from "#src/services/genshinParity/scenes/constants";
import { readSceneDifference } from "#src/services/genshinParity/scenes/readSceneDifference";
import { InvalidOperationError, Operation } from "@esposter/shared";
import { existsSync } from "node:fs";
import { join } from "node:path";

export interface SceneComparison extends SceneDifference {
  screen: string;
}
// Shoots every scene on the build as it stands, and reads how far each differs from its own baseline. A scene with no
// Baseline is refused, since there is nothing to compare it with
export const compareSceneCaptures = async (): Promise<SceneComparison[]> => {
  const comparisons: SceneComparison[] = [];
  for (const screen of SCENE_SCREENS) {
    const baselinePath = join(SCENE_BASELINE_DIRECTORY, `${screen}.png`);
    if (!existsSync(baselinePath))
      throw new InvalidOperationError(Operation.Read, baselinePath, "no baseline; write one with `scenes write` first");
    const currentPath = join(SCENE_CURRENT_DIRECTORY, `${screen}.png`);
    /* oxlint-disable sequential-loops/no-await-in-loop -- One device: one page is open at a time, as the baseline's
       shots are, so each scene is drawn on the GPU alone */
    await captureScene(screen, currentPath);
    const difference = await readSceneDifference(baselinePath, currentPath);
    // oxlint-enable sequential-loops/no-await-in-loop
    comparisons.push({ ...difference, screen });
  }
  return comparisons;
};
