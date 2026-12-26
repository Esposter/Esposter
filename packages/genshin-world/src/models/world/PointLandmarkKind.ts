import type { LandmarkKind } from "#src/models/world/LandmarkKind";

// A kind of landmark that stands at a transport point of the scene
export type PointLandmarkKind =
  | typeof LandmarkKind.StatueOfTheNewMoon
  | typeof LandmarkKind.StatueOfTheSeven
  | typeof LandmarkKind.TeleportWaypoint;
