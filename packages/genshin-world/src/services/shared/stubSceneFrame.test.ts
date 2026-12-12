import type { PerspectiveCamera } from "three";
import type { Mock } from "vitest";
import type { SceneClock } from "vue-threejs-headless";

import { describe } from "vitest";

// A stand-in for a scene frame: each frame runs the callback with the camera the test reads at that frame
export const stubSceneFrame = (
  callback: (clock: SceneClock) => void,
  onBeforeRender: Mock<(callback: () => void) => void>,
  readCamera: () => PerspectiveCamera | undefined,
): void => {
  onBeforeRender(() => {
    callback({ camera: readCamera(), delta: 0, elapsed: 0 });
  });
};

describe.todo("stubSceneFrame");
