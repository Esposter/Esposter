import type { WorldCameraPose } from "#src/models/world/WorldCameraPose";
import type { Vector3 } from "three";
import type { Ref } from "vue";
import type { SceneContext } from "vue-threejs-headless";

// What the camera is read through: the scene context the world is drawn through, the pose a reference holds it still
// At, whether the world is paused, and the floating origin its position is offset by
export interface WorldCameraOptions {
  checkIsPaused: () => boolean;
  context: Readonly<Ref<null | SceneContext>>;
  getCameraPose: () => undefined | WorldCameraPose;
  origin: Vector3;
}
