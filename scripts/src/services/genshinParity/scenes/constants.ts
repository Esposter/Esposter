import { PARITY_DIRECTORY } from "#src/services/genshinParity/shared/constants";
import { join } from "node:path";

// The screens that draw a scene through TresJS, which the scene captures, the scene bench and the scene size cover. Each
// Is named as the parity page names it (its fixture's screen)
export const SCENE_SCREENS: readonly string[] = ["LoginScreen", "PropsFixture", "WorldScreen"];
// The scenes the bench times: the page's bench reads the scene context a screen's scene provides, and the props fixture
// Provides none, so it is captured and sized but not benched
export const SCENE_BENCH_SCREENS: readonly string[] = ["LoginScreen", "WorldScreen"];
// A scene is drawn at the window's full size, the one a screen is judged at
export const SCENE_WIDTH = 1920;
export const SCENE_HEIGHT = 1080;
// The captures stay outside the repository, in the parity folder: the baseline is written once from a build and every
// Compare shoots the current build into the second folder, beside it
export const SCENE_CAPTURES_DIRECTORY: string = join(PARITY_DIRECTORY, "scene-captures");
export const SCENE_BASELINE_DIRECTORY: string = join(SCENE_CAPTURES_DIRECTORY, "baseline");
export const SCENE_CURRENT_DIRECTORY: string = join(SCENE_CAPTURES_DIRECTORY, "current");
// The largest mean difference, in percent of full scale, a scene may show against its own baseline and still pass. The
// Login and the props are drawn to the same bytes each run, so they hold to none. The world is not yet: its runs differ
// By about one 8-bit level a pixel on average (0.2 to 0.3 percent), and the bound takes that residual, not a real change
export const SCENE_MAX_MEAN_DIFFERENCE_PERCENT: Readonly<Record<string, number>> = {
  LoginScreen: 0,
  PropsFixture: 0,
  WorldScreen: 0.5,
};
