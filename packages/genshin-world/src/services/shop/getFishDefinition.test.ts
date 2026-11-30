import type { ItemDefinition } from "#src/models/inventory/ItemDefinition";

import { ItemCategory } from "genshin-interface";
import { describe } from "vitest";

// A fish a shop's goods are priced in or give, stackable as a material
export const getFishDefinition = (itemId: number): ItemDefinition => ({
  category: ItemCategory.Material,
  id: itemId,
  name: "Fish",
  rank: 1,
  rarity: 1,
  stackLimit: 99,
});

describe.todo("getFishDefinition");
