import type { StatueLandmark } from "#src/models/world/StatueLandmark";

import { createStatue } from "#src/services/shared/createStatue.test";
import { describe } from "vitest";

// The map's centre in catalogue metres, which the frame's suites project points about
export const MAP_CENTRE = { x: -1094.6, z: -2699.7 };
// The Statue of The Seven that names Galesong Hill's area, as an unlocked landmark stands
export const GALESONG_HILL_STATUE: StatueLandmark = { ...createStatue("", 0), areaId: "galesong-hill" };

describe.todo("constants");
