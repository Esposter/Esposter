import type { ExpMaterial } from "#src/models/inventory/ExpMaterial";
import type { InventoryItem } from "#src/models/inventory/InventoryItem";
import type { ItemCount } from "#src/models/inventory/ItemCount";

import { countInventoryItem } from "#src/services/inventory/countInventoryItem";

// The Character EXP materials a level's EXP is taken from, the largest first, each as many as covers what is left or as
// The bag holds. Undefined when the bag cannot cover it all, and otherwise the EXP taken, which may overshoot the level
export const getExpMaterialPlan = (
  expNeeded: number,
  items: InventoryItem[],
  expMaterials: readonly ExpMaterial[],
): { exp: number; takes: ItemCount[] } | undefined => {
  const takes: ItemCount[] = [];
  let remaining = expNeeded;
  for (const { experience, id } of expMaterials) {
    if (remaining <= 0) break;
    const count = Math.min(countInventoryItem(items, id), Math.ceil(remaining / experience));
    if (count > 0) takes.push({ count, id });
    remaining -= count * experience;
  }
  return remaining > 0 ? undefined : { exp: expNeeded - remaining, takes };
};
