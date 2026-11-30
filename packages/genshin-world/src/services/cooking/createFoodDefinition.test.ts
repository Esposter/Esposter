import type { ItemDefinition } from "#src/models/inventory/ItemDefinition";

import { COOKING_BATCH_LIMIT } from "#src/services/cooking/constants";
import { ItemCategory } from "genshin-interface";
import { describe } from "vitest";

export const createFoodDefinition = (id: number, stackLimit = COOKING_BATCH_LIMIT): ItemDefinition => ({
  category: ItemCategory.Food,
  id,
  name: "",
  rank: 0,
  rarity: 0,
  stackLimit,
});

describe.todo("createFoodDefinition");
