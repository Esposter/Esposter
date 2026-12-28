import type { DistanceFade } from "#src/models/atmosphere/DistanceFade";
import type { QuaternionTuple, Vector3Tuple } from "three";

// A soft disc of light hung round a lamp, up a wall or over a street, as the game sets each one of them
export interface Halo {
  // In linear light, past one where the game's own is
  color: Vector3Tuple;
  // The metres to what stands behind it over which it fades
  depthFade: number;
  // How soon it fades as it is seen edge on, and zero for one that never does
  edgeFade: number;
  // The share of the haze between it and the eye that it is seen through
  hazeShare: number;
  // Where it fades in as the camera leaves it
  nearFade: DistanceFade;
  // How strongly it shines, past one for a disc whose middle is full
  opacity: number;
  position: Vector3Tuple;
  rotation: QuaternionTuple;
  scale: Vector3Tuple;
  // Where it grows from nothing to its own size as the camera leaves it
  sizeFade: DistanceFade;
}
