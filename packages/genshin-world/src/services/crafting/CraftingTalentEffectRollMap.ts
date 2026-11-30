import type { CraftingRecipe } from "#src/models/crafting/CraftingRecipe";
import type { ItemCount } from "#src/models/inventory/ItemCount";

import { CraftingTalentEffect } from "#src/models/crafting/CraftingTalentEffect";
import { TalentBookIdOtherSeriesIdsMap } from "#src/services/crafting/TalentBookIdOtherSeriesIdsMap";
import { takeRandom } from "@esposter/shared";

// The items one draw that a crafting talent's chance lets through adds to a craft, by the talent's effect
export const CraftingTalentEffectRollMap: Readonly<
  Record<
    CraftingTalentEffect,
    (recipe: CraftingRecipe, firstMaterial: ItemCount | undefined, random: () => number) => ItemCount[]
  >
> = {
  [CraftingTalentEffect.DoubleProduct]: (recipe) => [{ count: recipe.resultCount, id: recipe.resultItemId }],
  [CraftingTalentEffect.Refund]: (_recipe, firstMaterial) =>
    firstMaterial ? [{ count: 1, id: firstMaterial.id }] : [],
  [CraftingTalentEffect.RegionalTalentMaterial]: (_recipe, firstMaterial, random) => {
    const otherSeriesIds = firstMaterial ? TalentBookIdOtherSeriesIdsMap[firstMaterial.id] : undefined;
    return otherSeriesIds ? [{ count: 1, id: takeRandom(otherSeriesIds, random) }] : [];
  },
};
