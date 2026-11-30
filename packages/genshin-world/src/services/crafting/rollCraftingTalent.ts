import type { CraftingRecipe } from "#src/models/crafting/CraftingRecipe";
import type { ItemCount } from "#src/models/inventory/ItemCount";

import { CharacterIdCraftingTalentMap } from "#src/services/crafting/CharacterIdCraftingTalentMap";
import { CraftingTalentEffectRollMap } from "#src/services/crafting/CraftingTalentEffectRollMap";

// The items a character's crafting talent adds to `count` crafts of a recipe. Each craft draws once, and a draw under
// The talent's chance doubles the recipe's result, refunds one of its first material, or adds the same tier of another
// Talent book series in the book's region. A character with no talent for the recipe's combine type adds nothing
export const rollCraftingTalent = (
  avatarId: number,
  recipe: CraftingRecipe,
  count: number,
  random: () => number,
): ItemCount[] => {
  const talent = CharacterIdCraftingTalentMap[avatarId];
  if (!talent?.combineTypes.includes(recipe.combineType)) return [];
  const [firstMaterial] = recipe.materials;
  return Array.from({ length: count }).flatMap(() => {
    if (random() >= talent.chance) return [];
    return CraftingTalentEffectRollMap[talent.effect](recipe, firstMaterial, random);
  });
};
