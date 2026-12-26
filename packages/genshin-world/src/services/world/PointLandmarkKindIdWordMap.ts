import type { PointLandmarkKind } from "#src/models/world/PointLandmarkKind";

import { LandmarkKind } from "#src/models/world/LandmarkKind";

// The word the id of each landmark that stands at a transport point carries for its kind
export const PointLandmarkKindIdWordMap = {
  [LandmarkKind.StatueOfTheNewMoon]: "new-moon-statue",
  [LandmarkKind.StatueOfTheSeven]: "seven-statue",
  [LandmarkKind.TeleportWaypoint]: "waypoint",
} as const satisfies Record<PointLandmarkKind, string>;
