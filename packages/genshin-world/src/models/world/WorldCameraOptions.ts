import type { WorldCameraPose } from "#src/models/world/WorldCameraPose";
import type { WorldCanvasInstance } from "#src/models/world/WorldCanvasInstance";
import type { Vector3 } from "three";
import type { Ref } from "vue";

// What the camera is read through: the canvas the world is drawn on, the pose a reference holds it still at, whether
// The world is paused, and the floating origin its position is offset by
export interface WorldCameraOptions {
  canvas: Readonly<Ref<null | WorldCanvasInstance>>;
  checkIsPaused: () => boolean;
  getCameraPose: () => undefined | WorldCameraPose;
  origin: Vector3;
}
