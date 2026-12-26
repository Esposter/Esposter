import type { GroundPoint } from "genshin-engine";

// Where something of the scene is and which way it faces: its place in the game's axes, its height, the place's `y`,
// And its turn about the vertical in degrees
export interface ScenePlace {
  height: number;
  position: GroundPoint;
  turnDegrees: number;
}
