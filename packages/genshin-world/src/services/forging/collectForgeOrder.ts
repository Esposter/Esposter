import type { ForgeOrder } from "#src/models/forging/ForgeOrder";
import type { ForgeRecipe } from "#src/models/forging/ForgeRecipe";
import type { ForgeResult } from "#src/models/forging/ForgeResult";
import type { ForgeTalent } from "#src/models/forging/ForgeTalent";
import type { Inventory } from "#src/models/inventory/Inventory";
import type { ItemCategoryRoomMap } from "#src/models/inventory/ItemCategoryRoomMap";
import type { ItemDefinition } from "#src/models/inventory/ItemDefinition";
import type { WeaponData } from "#src/models/weapon/WeaponData";

import { ForgeTalentKind } from "#src/models/forging/ForgeTalentKind";
import { computeForgeOrderDoneCount } from "#src/services/forging/computeForgeOrderDoneCount";
import { ADVENTURE_EXP_ITEM_ID } from "#src/services/forging/constants";
import { drawForgeResult } from "#src/services/forging/drawForgeResult";
import { toResultDefinition } from "#src/services/forging/toResultDefinition";
import { addInventoryItem } from "#src/services/inventory/addInventoryItem";

// The bag, the Adventure EXP and order after every unit of a queue's order done by `now` is taken in.
// Each done unit yields one result, drawn by weight from its recipe's results.
// The result is doubled at the chance the talents of this forge type give.
// A material result is taken from the item definitions.
// A weapon result, the weapon recipes' only kind, is taken from the weapons' names and rarities.
// Each one is a weapon entry of its own.
// The units done are counted from the moment the order began, at its seconds a unit.
// A unit's result is taken whole, so the units done before the first one the bag has no room for are taken in.
// That unit waits in the queue with the units behind it.
// An order fully collected is no order, and its queue is free again.
export const collectForgeOrder = (
  recipe: ForgeRecipe,
  order: ForgeOrder,
  {
    definitions,
    inventory,
    itemRooms,
    now,
    random,
    talents,
    weapons,
  }: {
    definitions: Map<number, ItemDefinition>;
    inventory: Inventory;
    itemRooms: ItemCategoryRoomMap;
    now: Temporal.Instant;
    random: () => number;
    talents: ForgeTalent[];
    weapons: Map<number, Pick<ItemDefinition, "name"> & WeaponData>;
  },
): { adventureExp: number; inventory: Inventory; order?: ForgeOrder } => {
  const doneCount = computeForgeOrderDoneCount(order, now);
  if (doneCount === 0) return { adventureExp: 0, inventory, order };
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
  for (const { count, itemId } of yields) {
    if (itemId === ADVENTURE_EXP_ITEM_ID) {
      adventureExp += count;
      collectedCount++;
      continue;
    }
    const added = addInventoryItem(
      collectedInventory,
      toResultDefinition(recipe, itemId, definitions, weapons),
      count,
      itemRooms,
    );
    if (added.overflow > 0) break;
    collectedCount++;
    collectedInventory = added.inventory;
  }
  if (collectedCount === 0) return { adventureExp: 0, inventory, order };
  const remainingCount = order.count - collectedCount;
  if (remainingCount === 0) return { adventureExp, inventory: collectedInventory };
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
  };
};
