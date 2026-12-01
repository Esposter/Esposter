import type { ItemDefinition } from "#src/models/inventory/ItemDefinition";

import { ItemCategory } from "genshin-interface";
import { describe } from "vitest";

// A material of the id given, with no name, rank or rarity, and the stack limit given, which the character, cooking,
// Crafting, forging and inventory suites build their items from
export const createMaterialDefinition = (id: number, stackLimit = 99): ItemDefinition => ({
  category: ItemCategory.Material,
  id,
  name: "",
  rank: 0,
  rarity: 0,
  stackLimit,
});

describe.todo("createMaterialDefinition");
