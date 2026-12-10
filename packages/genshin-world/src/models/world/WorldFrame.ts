import type { SceneClock } from "vue-threejs-headless";

// Registers a world composable's work to run before each frame is drawn, with that frame's clock, which carries the
// canvas's active camera. The lower priority runs first, as a scene's frame callbacks do. The scene form hands in the
// scene's frame callbacks, and the form still on TresJS its loop's
export type WorldFrame = (callback: (clock: SceneClock) => void, priority?: number) => void;
