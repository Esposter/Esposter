import { Currency } from "#src/models/inventory/Currency";
import { EMPTY_WALLET } from "#src/services/inventory/constants";
import { createMaterialDefinition } from "#src/services/inventory/createMaterialDefinition.test";
import { describe } from "vitest";

// The bag and the wallet the talent suites upgrade a talent from: five of the material its upgrades cost, and 500 Mora
export const TALENT_UPGRADE_MATERIAL = createMaterialDefinition(104_323);
export const TALENT_UPGRADE_INVENTORY = {
  items: [{ definition: TALENT_UPGRADE_MATERIAL, id: 0, quantity: 5 }],
  nextId: 1,
  quickSwapItemIds: [],
};
export const TALENT_UPGRADE_WALLET = { ...EMPTY_WALLET, [Currency.Mora]: 500 };

describe.todo("constants");
