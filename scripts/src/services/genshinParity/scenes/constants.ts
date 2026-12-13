import { PARITY_DIRECTORY } from "#src/services/genshinParity/shared/constants";
import { join } from "node:path";

// The screens that draw a 3D scene on `vue-threejs-headless`, which the scene captures and the scene bench cover.
// Each is named as the parity page names it (its fixture's screen)
export const SCENE_SCREENS: readonly string[] = ["LoginScreen", "PropsFixture", "WorldScreen"];
// The scenes the bench times: the page's bench reads the scene context a screen's scene hands up once it has drawn,
// Which every scene here does
export const SCENE_BENCH_SCREENS: readonly string[] = SCENE_SCREENS;
// A scene is drawn at the window's full size, the one a screen is judged at
export const SCENE_WIDTH = 1920;
export const SCENE_HEIGHT = 1080;
// The captures stay outside the repository, in the parity folder: the baseline is written once from a build, and each
// Compare shoots the current build into the second folder, beside it
const SCENE_CAPTURES_DIRECTORY: string = join(PARITY_DIRECTORY, "scene-captures");
export const SCENE_BASELINE_DIRECTORY: string = join(SCENE_CAPTURES_DIRECTORY, "baseline");
export const SCENE_CURRENT_DIRECTORY: string = join(SCENE_CAPTURES_DIRECTORY, "current");
// The frames a scene has drawn before its settle starts. A capture pads its clock with one-frame steps until the scene
// Has drawn this many, so every run settles from the same frame whatever its load drew. It is two cycles of the temporal
// Anti-aliasing's 32-frame jitter, so the jitter is at its start when the settle begins
export const SCENE_DRAWN_FRAMES = 64;
// The most pad steps a capture takes before a scene that draws too few frames is refused
export const SCENE_PAD_MAX_STEPS = 256;
// The largest mean difference, in percent of full scale, a scene may show against its own baseline and still pass.
// The login and the props are drawn to the same bytes each run, so they hold to none. The world's capture is pinned
// (`captureScene` pads its drawn frames, and `openParityPage` waits for the scene's mount), and five runs of that tree
// read 0.000018 to 0.000073 percent against their baseline, with no pair above 0.000067
// (`openspec/changes/genshin-parity-capture-noise/design.md`, "Pinned draw count"). 0.001 is the smallest round bound
// above the largest run that also holds every pair under a tenth of it, so it is neither raised for a run that passes it
// nor lowered below what the runs read
export const SCENE_MAX_MEAN_DIFFERENCE_PERCENT: Readonly<Record<string, number>> = {
  LoginScreen: 0,
  PropsFixture: 0,
  WorldScreen: 0.001,
};
