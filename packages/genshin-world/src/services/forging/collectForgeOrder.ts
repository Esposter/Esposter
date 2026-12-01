import type { ForgeOrder } from "#src/models/forging/ForgeOrder";
import type { ForgeRecipe } from "#src/models/forging/ForgeRecipe";
import type { ForgeResult } from "#src/models/forging/ForgeResult";
import type { ForgeTalent } from "#src/models/forging/ForgeTalent";
import type { Inventory } from "#src/models/inventory/Inventory";
import type { ItemCategoryRoomMap } from "#src/models/inventory/ItemCategoryRoomMap";
import type { ItemDefinition } from "#src/models/inventory/ItemDefinition";
import type { MaterialData } from "#src/models/inventory/MaterialData";
import type { Wallet } from "#src/models/inventory/Wallet";
import type { WeaponData } from "#src/models/weapon/WeaponData";

import { ForgeRecipeKind } from "#src/models/forging/ForgeRecipeKind";
import { ForgeTalentKind } from "#src/models/forging/ForgeTalentKind";
import { computeForgeOrderDoneCount } from "#src/services/forging/computeForgeOrderDoneCount";
import { drawForgeResult } from "#src/services/forging/drawForgeResult";
import { addInventoryItem } from "#src/services/inventory/addInventoryItem";
import { toWeaponDefinition } from "#src/services/inventory/toWeaponDefinition";
import { grantRewardItems } from "#src/services/reward/grantRewardItems";
import { InvalidOperationError, Operation } from "@esposter/shared";

// The bag, the wallet, the Adventure EXP and order after every unit of a queue's order done by `now` is taken in.
// Each done unit yields one result, drawn by weight from its recipe's results.
// The result is doubled at the chance the talents of this forge type give.
// A weapon result, the weapon recipes' only kind, is taken from the weapons' names and rarities, and each one is a
// Weapon entry of its own.
// Any other result is a reward item, granted through the one grant every reward goes through, which returns the
// Adventure EXP it holds for the rank to gain.
// The units done are counted from the moment the order began, at its seconds a unit.
// A unit's result is taken whole, so the units done before the first one the bag has no room for are taken in.
// That unit waits in the queue with the units behind it.
// An order fully collected is no order, and its queue is free again.
export const collectForgeOrder = (
  recipe: ForgeRecipe,
  order: ForgeOrder,
  {
    inventory,
    itemRooms,
    materialDataMap,
    names,
    now,
    random,
    talents,
    wallet,
    weapons,
  }: {
    inventory: Inventory;
    itemRooms: ItemCategoryRoomMap;
    materialDataMap: ReadonlyMap<number, MaterialData>;
    names: Readonly<Record<string, string>>;
    now: Temporal.Instant;
    random: () => number;
    talents: ForgeTalent[];
    wallet: Wallet;
    weapons: Map<number, Pick<ItemDefinition, "name"> & WeaponData>;
  },
): { adventureExp: number; inventory: Inventory; order?: ForgeOrder; wallet: Wallet } => {
  const doneCount = computeForgeOrderDoneCount(order, now);
  if (doneCount === 0) return { adventureExp: 0, inventory, order, wallet };
  const missChance = talents
    .filter(({ forgeType, kind }) => forgeType === recipe.forgeType && kind === ForgeTalentKind.ExtraResult)
    .reduce((chanceMissed, { ratio }) => chanceMissed * (1 - ratio), 1);
  const yields: ForgeResult[] = Array.from({ length: doneCount }, () => {
    const result = drawForgeResult(recipe.results, random());
    return random() < 1 - missChance ? { ...result, count: result.count * 2 } : result;
  });
  let adventureExp = 0;
  let collectedCount = 0;
  let collectedInventory = inventory;
  let collectedWallet = wallet;
  for (const { count, itemId } of yields) {
    if (recipe.kind === ForgeRecipeKind.Weapon) {
      const weapon = weapons.get(itemId);
      if (!weapon) throw new InvalidOperationError(Operation.Read, String(itemId), "has no weapon definition");
      const added = addInventoryItem(collectedInventory, toWeaponDefinition(weapon, weapon.name), count, itemRooms);
      if (added.overflow > 0) break;
      collectedInventory = added.inventory;
    } else {
      const granted = grantRewardItems(
        collectedWallet,
        collectedInventory,
        [{ count, id: itemId }],
        names,
        materialDataMap,
        itemRooms,
      );
      if (granted.overflow.length > 0) break;
      adventureExp += granted.adventureExp;
      collectedInventory = granted.inventory;
      collectedWallet = granted.wallet;
    }
    collectedCount++;
  }
  if (collectedCount === 0) return { adventureExp: 0, inventory, order, wallet };
  const remainingCount = order.count - collectedCount;
  if (remainingCount === 0) return { adventureExp, inventory: collectedInventory, wallet: collectedWallet };
  return {
    adventureExp,
    inventory: collectedInventory,
    order: {
      count: remainingCount,
      queueId: order.queueId,
      recipeId: order.recipeId,
      startedAt: order.startedAt.add({ seconds: collectedCount * order.unitSeconds }),
      unitSeconds: order.unitSeconds,
    },
    wallet: collectedWallet,
  };
};
