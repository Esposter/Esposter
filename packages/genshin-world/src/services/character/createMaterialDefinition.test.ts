import type { ItemDefinition } from "#src/models/inventory/ItemDefinition";

import { ItemCategory } from "genshin-interface";
import { describe } from "vitest";

// A material of the id given, stacked and rarity as the character materials are
export const createMaterialDefinition = (id: number): ItemDefinition => ({
  category: ItemCategory.Material,
  id,
  name: "name",
  rank: 1,
  rarity: 1,
  stackLimit: 99,
});

describe.todo("createMaterialDefinition");
