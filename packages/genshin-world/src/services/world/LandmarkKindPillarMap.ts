import type { LandmarkPillar } from "#src/models/world/LandmarkPillar";

import { LandmarkKind } from "#src/models/world/LandmarkKind";

// Provisional: the pillar each landmark kind stands as until its own kit is built. `World/Landmarks` draws every kind
// It has no kit for from here, so a kind with neither fails the typecheck rather than standing in the world unseen
export const LandmarkKindPillarMap = {
  [LandmarkKind.DomainEntrance]: { color: "#7b8fa6", height: 6, width: 2 },
  [LandmarkKind.StatueOfTheNewMoon]: { color: "#b9c4e6", height: 6, width: 1.5 },
  [LandmarkKind.TeleportWaypoint]: { color: "#c9b26b", height: 3, width: 1.5 },
} as const satisfies Partial<Record<LandmarkKind, LandmarkPillar>>;
