import type { HomePlacement } from "#src/models/home/HomePlacement";

import { describe } from "vitest";

const SCENE_ID = 2;
const AREA_ID = 1;

// A placement of a furnishing in an area, at the origin and unturned, in the scene the home suites share
export const createHomePlacement = (furnishingItemId: number, areaId = AREA_ID): HomePlacement => ({
  areaId,
  furnishingItemId,
  position: { x: 0, y: 0, z: 0 },
  rotation: 0,
  sceneId: SCENE_ID,
});

describe.todo("createHomePlacement");
