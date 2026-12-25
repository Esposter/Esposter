import { LandmarkKind } from "#src/models/world/LandmarkKind";

// The kinds of landmark that stand at a transport point of the scene, each with the word its id carries
export const PointLandmarkKindIdWordMap = {
  [LandmarkKind.StatueOfTheNewMoon]: "new-moon-statue",
  [LandmarkKind.StatueOfTheSeven]: "seven-statue",
  [LandmarkKind.TeleportWaypoint]: "waypoint",
} as const satisfies Partial<Record<LandmarkKind, string>>;
export type PointLandmarkKind = keyof typeof PointLandmarkKindIdWordMap;
