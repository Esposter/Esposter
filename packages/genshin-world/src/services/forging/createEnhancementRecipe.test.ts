import type { ForgeRecipe } from "#src/models/forging/ForgeRecipe";

import { ForgeRecipeKind } from "#src/models/forging/ForgeRecipeKind";
import { FORGE_ENHANCEMENT_TYPE } from "#src/services/forging/constants";
import { describe } from "vitest";

// An Enhancement recipe of three of one ore for one Fine Enhancement Ore, six seconds a unit
export const createEnhancementRecipe = (): ForgeRecipe => ({
  forgePoint: 2000,
  forgeType: FORGE_ENHANCEMENT_TYPE,
  id: 11_002,
  kind: ForgeRecipeKind.Enhancement,
  materials: [{ count: 3, id: 101_002 }],
  mora: 10,
  playerLevel: 2,
  queueSize: 20,
  results: [{ count: 1, itemId: 104_012, weight: 1 }],
  seconds: 6,
  unlockItemIds: [],
});

describe.todo("createEnhancementRecipe");
