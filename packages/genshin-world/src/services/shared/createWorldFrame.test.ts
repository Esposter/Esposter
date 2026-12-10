import type { WorldFrame } from "#src/models/world/WorldFrame";
import type { PerspectiveCamera } from "three";
import type { Mock } from "vitest";

import { describe } from "vitest";

// A frame adapter for a composable's onFrame: each frame of the scene hands the callback the camera the test stands
export const createWorldFrame =
  (onBeforeRender: Mock<(callback: () => void) => void>, camera: { value?: unknown }): WorldFrame =>
  (callback) => {
    onBeforeRender(() => {
      callback({ camera: camera.value as PerspectiveCamera, delta: 0, elapsed: 0 });
    });
  };

describe.todo("createWorldFrame");
