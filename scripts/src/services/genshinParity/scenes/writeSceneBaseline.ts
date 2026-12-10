import { captureScene } from "#src/services/genshinParity/scenes/captureScene";
import { SCENE_BASELINE_DIRECTORY, SCENE_SCREENS } from "#src/services/genshinParity/scenes/constants";
import { join } from "node:path";

// Writes every scene's baseline from the build as it stands, which each later compare is held to
export const writeSceneBaseline = async (): Promise<string[]> => {
  const paths: string[] = [];
  for (const screen of SCENE_SCREENS) {
    const path = join(SCENE_BASELINE_DIRECTORY, `${screen}.png`);
    /* oxlint-disable sequential-loops/no-await-in-loop -- One device: one page is open at a time, since each shot draws
       the whole window on the one GPU, and the scenes are written in their list's order */
    await captureScene(screen, path);
    // oxlint-enable sequential-loops/no-await-in-loop
    paths.push(path);
  }
  return paths;
};
