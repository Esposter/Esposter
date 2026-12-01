import type { Inventory } from "#src/models/inventory/Inventory";
import type { ItemDefinition } from "#src/models/inventory/ItemDefinition";

import { describe } from "vitest";

// A bag holding the quantity given of one item, of the definition given, in its first slot
export const createHomeInventory = (definition: ItemDefinition, quantity: number): Inventory => ({
  items: [{ definition, id: 1, quantity }],
  nextId: 2,
  quickSwapItemIds: [],
});

describe.todo("createHomeInventory");
