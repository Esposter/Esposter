import type { MaterialRow } from "#src/models/genshinAssets/shared/MaterialRow";
import type { ExcelShopGoodsRow } from "#src/models/genshinAssets/shops/ExcelShopGoodsRow";

import { readPublishedGameData } from "#src/services/gameData/readPublishedGameData";
import { readCookingRecipes } from "#src/services/genshinAssets/cooking/readCookingRecipes";
import { readMondstadtExpeditionPlaces } from "#src/services/genshinAssets/expeditions/readMondstadtExpeditionPlaces";
import { MATERIAL_TYPE_NONE } from "#src/services/genshinAssets/gathering/constants";
import {
  BAG_MATERIAL_TYPES,
  MATERIAL_TABLE_NAME,
  UNLOCK_GADGET_APPEARANCE_USE_OP,
} from "#src/services/genshinAssets/items/constants";
import { readItemTableMap } from "#src/services/genshinAssets/items/readItemTableMap";
import { toBagMaterialType } from "#src/services/genshinAssets/items/toBagMaterialType";
import { checkIsFishingAssociationGood } from "#src/services/genshinAssets/shops/checkIsFishingAssociationGood";
import { GOOD_HUNTER_SHOP_TYPE } from "#src/services/genshinAssets/shops/constants";
import { SHOP_GOODS_TABLE_NAME } from "#src/services/genshinText/constants";
import { readCarriedQuestRewards } from "#src/services/genshinText/readCarriedQuestRewards";
import { readExcelTable } from "#src/services/genshinText/readExcelTable";
import { readQuestMaps } from "#src/services/genshinText/readQuestMaps";
import { InvalidOperationError, Operation } from "@esposter/shared";
import {
  CHARACTER_EXP_ITEM_ID,
  craftingRecipeSchema,
  enemyDropFamilyRowSchema,
  ForgeRecipeKind,
  forgeRecipeSchema,
  gadgetRowSchema,
  GameDataset,
  MAX_ITEM_QUANTITY,
  OfferingKind,
  offeringLevelItemSchema,
  offeringRewardSchema,
  reputationCitySchema,
  WALLET_ITEM_IDS,
} from "genshin-world/definitions";
import { z } from "zod";

// The items every drop family's table names, every expedition's reward preview gives, every forge and crafting recipe
// Takes or yields, every dish a cook recipe yields and every instruction that teaches it, every gadget of the gadgets
// Slice, every offering's levels take or pay, every item a Reputation level pays, every item the
// Mondstadt grocery and the Good Hunter sell, each Fishing Association's goods and their fish, and every item a carried
// Quest's finish pays, each read from the game's material table with its name's text id, which `genshin:text names`
// Writes into the name-text chunks.
// The wallet's currencies are no items: Mora, Primogems and the rest are held by the wallet, and Adventure EXP is taken
// By the Adventure Rank, and Character EXP, which no grant pays yet, is no item either, so none is written. A weapon a
// Recipe yields is no item either, it is in the weapon table. The
// Recipes and the levels are the records their steps published, read from the dev account. An item no table holds is
// An error, and so is an item the table gives no type: the publish names every such item at once, so a typeless item a
// Source adds fails the publish rather than showing in no tab. So is an item whose stack limit is past the save's
// Ceiling, since a save holding it would be refused. Returns the record the materials publish under
export const buildItems = async (): Promise<Record<string, unknown>> => {
  const expeditionItemIds = readMondstadtExpeditionPlaces().flatMap(({ durations }) =>
    durations.flatMap(({ items }) => items.map(({ itemId }) => itemId)),
  );
  const forgeRecipes = z.array(forgeRecipeSchema).parse(await readPublishedGameData("forging/recipes"));
  const forgeItemIds = [
    ...forgeRecipes.flatMap(({ materials }) => materials.map(({ id }) => id)),
    ...forgeRecipes
      .filter(({ kind }) => kind !== ForgeRecipeKind.Weapon)
      .flatMap(({ results }) => results.map(({ itemId }) => itemId)),
  ];
  const gadgetRows = z.array(gadgetRowSchema).parse(await readPublishedGameData("gadgets/gadgets"));
  const craftingRecipes = z.array(craftingRecipeSchema).parse(await readPublishedGameData("crafting/recipes"));
  const enemyDropFamilies = z
    .array(enemyDropFamilyRowSchema)
    .parse(await readPublishedGameData("enemies/dropFamilies"));
  // The published levels' shape: the items each level takes, and the rewards it pays, fixed or drawn from pooled sets,
  // As the Offerings builder writes them. Every offering's levels are read, each kind under its own key
  const offeringLevelsSchema = z.array(
    z.object({
      items: z.array(offeringLevelItemSchema),
      reward: z.discriminatedUnion("kind", [
        z.object({ kind: z.literal("fixed"), rewards: z.array(offeringRewardSchema) }),
        z.object({ kind: z.literal("pool"), sets: z.array(z.array(offeringRewardSchema)) }),
      ]),
    }),
  );
  const offeringLevelRows = (
    await Promise.all(
      Object.values(OfferingKind).map(async (kind) =>
        offeringLevelsSchema.parse(await readPublishedGameData(`offerings/${kind}`)),
      ),
    )
  ).flat();
  const { levels: reputationLevels } = reputationCitySchema.parse(await readPublishedGameData("reputation/mondstadt"));
  const groceryGoods = z
    .array(z.object({ itemId: z.int() }))
    .parse(await readPublishedGameData("shops/mondstadtGeneralGoods"));
  const shopGoodsRows = readExcelTable<ExcelShopGoodsRow>(SHOP_GOODS_TABLE_NAME);
  // The fish a Fishing Association's goods are bought with, and the items they give, as the goods table names them
  const fishingGoods = shopGoodsRows.filter((row) => checkIsFishingAssociationGood(row));
  const fishingGoodItemIds = [
    ...fishingGoods.map(({ itemId }) => itemId),
    ...fishingGoods.flatMap(({ costItems }) =>
      costItems.flatMap(({ count = 0, id = 0 }) => (count > 0 && id > 0 ? [id] : [])),
    ),
  ];
  // The food, cooking ingredients and recipes the Good Hunter sells, the goods of its shop as the goods table names
  // Them
  const goodHunterGoods = shopGoodsRows.filter((row) => row.shopType === GOOD_HUNTER_SHOP_TYPE);
  const materialRows = readExcelTable<MaterialRow>(MATERIAL_TABLE_NAME);
  const materialRowMap = new Map(materialRows.map((materialRow) => [materialRow.id, materialRow] as const));
  const itemTableMap = readItemTableMap(materialRows);
  const cookingRecipes = readCookingRecipes();
  const { mainQuestMap, subQuestMap } = readQuestMaps();
  const questRewardItemIds = [...readCarriedQuestRewards(mainQuestMap, subQuestMap).values()].flatMap((rewards) =>
    rewards.map(({ itemId }) => itemId),
  );
  const itemIds = [
    ...new Set([
      ...enemyDropFamilies.flatMap(({ materials }) => materials.map(({ itemId }) => itemId)),
      ...cookingRecipes.flatMap(({ resultItemIds }) => Object.values(resultItemIds)),
      ...cookingRecipes.flatMap(({ unlockItemIds }) => unlockItemIds),
      ...expeditionItemIds,
      ...forgeItemIds,
      ...gadgetRows.map(({ id }) => id),
      ...craftingRecipes.flatMap(({ materials }) => materials.map(({ id }) => id)),
      ...craftingRecipes.map(({ resultItemId }) => resultItemId),
      ...offeringLevelRows.flatMap(({ items, reward }) => [
        ...items.map(({ itemId }) => itemId),
        ...(reward.kind === "fixed" ? reward.rewards : reward.sets.flat()).map(({ itemId }) => itemId),
      ]),
      ...reputationLevels.flatMap(({ reward }) => reward.items.map(({ id }) => id)),
      ...groceryGoods.map(({ itemId }) => itemId),
      ...fishingGoodItemIds,
      ...goodHunterGoods.map(({ itemId }) => itemId),
      ...materialRows
        .filter(
          ({ materialType }) =>
            materialType !== undefined && BAG_MATERIAL_TYPES.includes(toBagMaterialType(materialType)),
        )
        .map(({ id }) => id),
      ...questRewardItemIds,
    ]),
  ]
    .filter((itemId) => !WALLET_ITEM_IDS.includes(itemId) && itemId !== CHARACTER_EXP_ITEM_ID)
    .toSorted((firstId, secondId) => firstId - secondId);
  const typelessItemIds: number[] = [];
  const items = itemIds.flatMap((itemId) => {
    if (!itemTableMap.has(itemId))
      throw new InvalidOperationError(Operation.Read, String(itemId), "is in no item table");
    const materialRow = materialRowMap.get(itemId);
    // A weapon, furnishing or reliquary is held by its own table, so the bag holds no item of it
    if (!materialRow) return [];
    const { materialType } = materialRow;
    if (materialType === undefined || materialType === MATERIAL_TYPE_NONE) {
      if (!materialRow.itemUse.some(({ useOp }) => useOp === UNLOCK_GADGET_APPEARANCE_USE_OP))
        typelessItemIds.push(itemId);
      return [];
    }
    return [
      {
        ...(materialRow.destroyRule !== undefined && { destroyRule: materialRow.destroyRule }),
        id: materialRow.id,
        materialType: toBagMaterialType(materialType),
        nameTextId: String(materialRow.nameTextMapHash),
        rank: materialRow.rank,
        rarity: materialRow.rankLevel,
        stackLimit: materialRow.stackLimit,
      },
    ];
  });
  if (typelessItemIds.length > 0)
    throw new InvalidOperationError(
      Operation.Read,
      typelessItemIds.join(", "),
      "has no material type in the material table, so the bag would show it in no tab",
    );
  const oversizedItemIds = items.filter(({ stackLimit }) => stackLimit > MAX_ITEM_QUANTITY).map(({ id }) => id);
  if (oversizedItemIds.length > 0)
    throw new InvalidOperationError(
      Operation.Read,
      oversizedItemIds.join(", "),
      `has a stack limit past the save's ceiling of ${MAX_ITEM_QUANTITY}, so a save holding it is refused`,
    );
  return { [`${GameDataset.Items}/materials`]: items };
};
