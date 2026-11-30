import type { Character } from "#src/models/character/Character";
import type { ExpMaterial } from "#src/models/inventory/ExpMaterial";
import type { Inventory } from "#src/models/inventory/Inventory";
import type { Wallet } from "#src/models/inventory/Wallet";

import { Currency } from "#src/models/inventory/Currency";
import { CHARACTER_EXP_PER_MORA } from "#src/services/character/constants";
import { getExpMaterialPlan } from "#src/services/character/getExpMaterialPlan";
import { takeInventoryItems } from "#src/services/inventory/takeInventoryItems";

// A character raised one level takes the bag's Character EXP materials that level needs, and the Mora the EXP costs.
// Undefined where the level is at its cap or past the table, or the bag or the wallet cannot cover it.
// In that case nothing is taken.
export const levelUpCharacter = (
  character: Character,
  {
    expMaterials,
    expToNext,
    inventory,
    maxLevel,
    wallet,
  }: {
    expMaterials: readonly ExpMaterial[];
    expToNext: readonly number[];
    inventory: Inventory;
    maxLevel: number;
    wallet: Wallet;
  },
): { character: Character; inventory: Inventory; wallet: Wallet } | undefined => {
  const expNeeded = expToNext[character.level - 1];
  if (character.level >= maxLevel || expNeeded === undefined) return undefined;
  const plan = getExpMaterialPlan(expNeeded, inventory.items, expMaterials);
  if (!plan) return undefined;
  const mora = plan.exp / CHARACTER_EXP_PER_MORA;
  if (wallet[Currency.Mora] < mora) return undefined;
  return {
    character: { ...character, level: character.level + 1 },
    inventory: {
      ...inventory,
      items: plan.takes.reduce((items, { count, id }) => takeInventoryItems(items, id, count), inventory.items),
    },
    wallet: { ...wallet, [Currency.Mora]: wallet[Currency.Mora] - mora },
  };
};
