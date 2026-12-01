import type { ForgeRecipe } from "#src/models/forging/ForgeRecipe";
import type { ItemDefinition } from "#src/models/inventory/ItemDefinition";
import type { WeaponData } from "#src/models/weapon/WeaponData";

import { ForgeRecipeKind } from "#src/models/forging/ForgeRecipeKind";
import { toWeaponDefinition } from "#src/services/inventory/toWeaponDefinition";
import { InvalidOperationError, Operation } from "@esposter/shared";

// A weapon is in the bag as the wish grants one: a weapon category entry of one, with no rank of its own.
// Its tab sorts it by level and quality.
// A material's definition is read from its item id.
export const toResultDefinition = (
  recipe: ForgeRecipe,
  itemId: number,
  definitions: Map<number, ItemDefinition>,
  weapons: Map<number, Pick<ItemDefinition, "name"> & WeaponData>,
): ItemDefinition => {
  if (recipe.kind === ForgeRecipeKind.Weapon) {
    const weapon = weapons.get(itemId);
    if (!weapon) throw new InvalidOperationError(Operation.Read, String(itemId), "has no weapon definition");
    return toWeaponDefinition(weapon, weapon.name);
  }
  const definition = definitions.get(itemId);
  if (!definition) throw new InvalidOperationError(Operation.Read, String(itemId), "has no definition in the bag");
  return definition;
};
