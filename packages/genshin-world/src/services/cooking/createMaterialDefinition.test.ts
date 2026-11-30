import type { ItemDefinition } from "#src/models/inventory/ItemDefinition";

import { ItemCategory } from "genshin-interface";
import { describe } from "vitest";

export const createMaterialDefinition = (id: number, stackLimit = 99): ItemDefinition => ({
  category: ItemCategory.Material,
  id,
  name: "",
  rank: 0,
  rarity: 0,
  stackLimit,
});

describe.todo("createMaterialDefinition");
