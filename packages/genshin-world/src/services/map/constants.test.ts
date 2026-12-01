import type { StatueLandmark } from "#src/models/world/StatueLandmark";

import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { describe } from "vitest";

// The map's centre in catalogue metres, which the frame's suites project points about
export const MAP_CENTRE = { x: -1094.6, z: -2699.7 };
// The Statue of The Seven that names Galesong Hill's area, as an unlocked landmark stands
export const GALESONG_HILL_STATUE: StatueLandmark = {
  areaId: "galesong-hill",
  heightOffset: 0,
  id: "",
  kind: LandmarkKind.StatueOfTheSeven,
  position: { x: 0, z: 0 },
  rotation: 0,
};

describe.todo("constants");
