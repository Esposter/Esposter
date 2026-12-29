import type { Inventory } from "#src/models/inventory/Inventory";
import type { InventoryAddition } from "#src/models/inventory/InventoryAddition";
import type { ItemCategoryRoomMap } from "#src/models/inventory/ItemCategoryRoomMap";
import type { MaterialData } from "#src/models/inventory/MaterialData";
import type { MaterialSourcePlace } from "#src/models/wildlife/MaterialSourcePlace";

import { addInventoryItem } from "#src/services/inventory/addInventoryItem";
import { getItemDefinition } from "#src/services/inventory/getItemDefinition";

// A material source picked up into the bag as its item, once: the bag takes it and the source is taken out of the world
// With it. Only an item the bag took counts toward a collection objective
export const pickUpMaterialSource = (
  materialSources: readonly MaterialSourcePlace[],
  placeId: string,
  inventory: Inventory,
  names: Readonly<Record<string, string>>,
  materialDataMap: ReadonlyMap<number, MaterialData>,
  itemRooms: ItemCategoryRoomMap,
): InventoryAddition & { pickedItemId?: number } => {
  const place = materialSources.find(({ id }) => id === placeId);
  if (!place) return { inventory, overflow: 0 };
  const addition = addInventoryItem(
    inventory,
    getItemDefinition(place.kind.itemId, names, materialDataMap),
    1,
    itemRooms,
  );
  return addition.overflow === 0 ? { ...addition, pickedItemId: place.kind.itemId } : addition;
};
