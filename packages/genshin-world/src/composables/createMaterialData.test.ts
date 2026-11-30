import type { MaterialData } from "#src/models/inventory/MaterialData";

import { MaterialType } from "#src/models/inventory/MaterialType";
import { describe } from "vitest";

// A Consume material with the given id and a stack limit of ninety-nine
export const createMaterialData = (id: number): MaterialData => ({
  id,
  materialType: MaterialType.Consume,
  nameTextId: "1",
  rank: 1,
  rarity: 1,
  stackLimit: 99,
});

describe.todo("createMaterialData");
