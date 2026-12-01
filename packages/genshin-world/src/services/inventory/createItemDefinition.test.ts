import type { ItemDefinition } from "#src/models/inventory/ItemDefinition";

import { ItemCategory } from "genshin-interface";
import { describe } from "vitest";

// A material of the id given, with no name, rank or rarity, and the stack limit given
// Cooking and crafting suites build their items from it
export const createItemDefinition = (id: number, stackLimit = 99): ItemDefinition => ({
  category: ItemCategory.Material,
  id,
  name: "",
  rank: 0,
  rarity: 0,
  stackLimit,
});

describe.todo("createItemDefinition");
