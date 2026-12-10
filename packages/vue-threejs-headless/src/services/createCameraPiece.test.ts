import type { ScenePieceEntry } from "#src/composables/ScenePieceEntry.test";
import type { PerspectiveCamera } from "three/webgpu";

import ScenePiece from "#src/composables/ScenePiece.test.vue";
import { useSceneCamera } from "#src/composables/useSceneCamera";
import { describe } from "vitest";

// A renderless piece that provides `camera` to the canvas it is mounted under, as a piece's setup runs
export const createCameraPiece = (camera: PerspectiveCamera): ScenePieceEntry => ({
  component: ScenePiece,
  key: "camera",
  props: {
    run: () => {
      useSceneCamera(camera);
    },
  },
});

describe.todo("createCameraPiece");
