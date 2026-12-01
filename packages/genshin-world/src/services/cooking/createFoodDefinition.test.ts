import type { ItemDefinition } from "#src/models/inventory/ItemDefinition";

import { COOKING_BATCH_LIMIT } from "#src/services/cooking/constants";
import { createItemDefinition } from "#src/services/inventory/createItemDefinition.test";
import { ItemCategory } from "genshin-interface";
import { describe } from "vitest";

export const createFoodDefinition = (id: number, stackLimit = COOKING_BATCH_LIMIT): ItemDefinition =>
  createItemDefinition(ItemCategory.Food, id, stackLimit);

describe.todo("createFoodDefinition");
