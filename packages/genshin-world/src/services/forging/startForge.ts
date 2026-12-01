import type { ForgeProgress } from "#src/models/forging/ForgeProgress";
import type { ForgeRecipe } from "#src/models/forging/ForgeRecipe";
import type { ForgeTalent } from "#src/models/forging/ForgeTalent";
import type { Inventory } from "#src/models/inventory/Inventory";
import type { ItemCategoryRoomMap } from "#src/models/inventory/ItemCategoryRoomMap";
import type { ItemDefinition } from "#src/models/inventory/ItemDefinition";
import type { Wallet } from "#src/models/inventory/Wallet";
import type { ResinParam } from "#src/models/originalResin/ResinParam";

import { ForgeTalentKind } from "#src/models/forging/ForgeTalentKind";
import { Currency } from "#src/models/inventory/Currency";
import { ORIGINAL_RESIN_ITEM_ID } from "#src/services/crafting/constants";
import { checkIsForgeDailyCapReached } from "#src/services/forging/checkIsForgeDailyCapReached";
import { checkIsForgeRecipeOpen } from "#src/services/forging/checkIsForgeRecipeOpen";
import { checkIsForgeRecipeRefusedInRealm } from "#src/services/forging/checkIsForgeRecipeRefusedInRealm";
import { computeForgeQueueCount } from "#src/services/forging/computeForgeQueueCount";
import { computeForgeTalents } from "#src/services/forging/computeForgeTalents";
import { readForgedPointsToday } from "#src/services/forging/readForgedPointsToday";
import { refundForgeOres } from "#src/services/forging/refundForgeOres";
import { checkIsItemCountsHeld } from "#src/services/inventory/checkIsItemCountsHeld";
import { takeItemCounts } from "#src/services/inventory/takeItemCounts";
import { spendOriginalResin } from "#src/services/originalResin/spendOriginalResin";
import { computeGameDay } from "#src/services/time/computeGameDay";

// The bag, wallet and progress after `count` units of a recipe are started in a free queue at `now`: their materials
// Taken from the bag and their Mora paid, their forge points counted toward the game day's cap, and any forging talent
// The party's characters give this recipe's forge type applied, its seconds saved and its ores refunded. Undefined,
// With nothing spent, where the recipe is not open, the count is more than one queue holds, every queue the rank opens
// Is busy, the materials, the Original Resin or the Mora fall short, the day's cap would be passed, or the Serenitea
// Pot refuses the recipe. The Original Resin is paid from the wallet, as crafting pays it, and the other materials are
// Taken from the bag
export const startForge = (
  recipe: ForgeRecipe,
  count: number,
  {
    adventureRank,
    dailyPointCap,
    definitions,
    forgeQueuePlayerLevels,
    forgeTalents,
    inventory,
    isInRealm,
    itemRooms,
    now,
    partyCharacterIds,
    progress,
    resinParam,
    wallet,
  }: {
    adventureRank: number;
    dailyPointCap: number;
    definitions: Map<number, ItemDefinition>;
    forgeQueuePlayerLevels: readonly number[];
    forgeTalents: Readonly<Record<number, ForgeTalent>>;
    inventory: Inventory;
    isInRealm: boolean;
    itemRooms: ItemCategoryRoomMap;
    now: Temporal.Instant;
    partyCharacterIds: number[];
    progress: ForgeProgress;
    resinParam: ResinParam;
    wallet: Wallet;
  },
): { inventory: Inventory; progress: ForgeProgress; wallet: Wallet } | undefined => {
  const resinCount = recipe.materials.find(({ id }) => id === ORIGINAL_RESIN_ITEM_ID)?.count ?? 0;
  const spentWallet = spendOriginalResin(wallet, resinCount * count, now, resinParam);
  const bagMaterials = recipe.materials.filter(({ id }) => id !== ORIGINAL_RESIN_ITEM_ID);
  const queueCount = computeForgeQueueCount(adventureRank, forgeQueuePlayerLevels);
  const queueId = Array.from({ length: queueCount }, (_value, index) => index + 1).find(
    (id) => !progress.orders.some((order) => order.queueId === id),
  );
  if (
    queueId === undefined ||
    !checkIsForgeRecipeOpen(recipe, progress, adventureRank) ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > recipe.queueSize ||
    checkIsForgeDailyCapReached(recipe, count, progress, now, dailyPointCap) ||
    (isInRealm && checkIsForgeRecipeRefusedInRealm(recipe)) ||
    !checkIsItemCountsHeld(inventory.items, bagMaterials, count) ||
    !spentWallet ||
    wallet[Currency.Mora] < recipe.mora * count
  )
    return undefined;
  const talents = computeForgeTalents(partyCharacterIds, forgeTalents).filter(
    ({ forgeType }) => forgeType === recipe.forgeType,
  );
  const unitSeconds = Math.round(
    talents.reduce(
      (seconds, { kind, ratio }) => (kind === ForgeTalentKind.ReduceTime ? seconds * (1 - ratio) : seconds),
      recipe.seconds,
    ),
  );
  const gameDay = computeGameDay(now);
  const forgedPoints = readForgedPointsToday(progress, gameDay);
  const takenInventory = { ...inventory, items: takeItemCounts(inventory.items, bagMaterials, count) };
  return {
    inventory: refundForgeOres(takenInventory, recipe, count, talents, definitions, itemRooms),
    progress: {
      ...progress,
      forgedPoints: forgedPoints + recipe.forgePoint * count,
      forgedPointsDay: gameDay,
      orders: [...progress.orders, { count, queueId, recipeId: recipe.id, startedAt: now, unitSeconds }],
    },
    wallet: { ...spentWallet, [Currency.Mora]: spentWallet[Currency.Mora] - recipe.mora * count },
  };
};
