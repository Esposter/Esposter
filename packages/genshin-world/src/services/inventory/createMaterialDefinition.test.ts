import type { ItemDefinition } from "#src/models/inventory/ItemDefinition";

import { createItemDefinition } from "#src/services/inventory/createItemDefinition.test";
import { ItemCategory } from "genshin-interface";
import { describe } from "vitest";

// A material of the id and stack limit given, which the character, cooking, forging and inventory suites build from
export const createMaterialDefinition = (id: number, stackLimit = 99): ItemDefinition =>
  createItemDefinition(ItemCategory.Material, id, stackLimit);

describe.todo("createMaterialDefinition");
