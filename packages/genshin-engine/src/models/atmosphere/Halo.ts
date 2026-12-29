import type { DistanceFade } from "#src/models/atmosphere/DistanceFade";
import type { QuaternionTuple, Vector3Tuple } from "three";

// A soft light the game hangs in the air and sets by itself: a disc round a lamp, up a wall or over a street, or a ray
// Slanting down
export interface Halo {
  // In linear light, past one where the game's own is
  color: Vector3Tuple;
  // The metres to what stands behind it over which it fades
  depthFade: number;
  // How soon it fades as it is seen edge on, and zero for one that never does
  edgeFade: number;
  // The power that is raised to, which draws the fade in toward the edge as it grows
  edgePower: number;
  // The share of the haze between it and the eye that it is seen through
  hazeShare: number;
  // Where it fades in as the camera leaves it
  nearFade: DistanceFade;
  // How strongly it shines, past one for one whose middle is full
  opacity: number;
  position: Vector3Tuple;
  rotation: QuaternionTuple;
  scale: Vector3Tuple;
  // Where it grows from nothing to its own size as the camera leaves it
  sizeFade: DistanceFade;
}
