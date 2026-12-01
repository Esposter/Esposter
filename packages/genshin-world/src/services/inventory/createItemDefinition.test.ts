import type { ItemDefinition } from "#src/models/inventory/ItemDefinition";
import type { ItemCategory } from "genshin-interface";

import { describe } from "vitest";

// An item of the category and id given, with no name, rank or rarity, and the stack limit given, one by default
export const createItemDefinition = (category: ItemCategory, id: number, stackLimit = 1): ItemDefinition => ({
  category,
  id,
  name: "",
  rank: 0,
  rarity: 0,
  stackLimit,
});

describe.todo("createItemDefinition");
