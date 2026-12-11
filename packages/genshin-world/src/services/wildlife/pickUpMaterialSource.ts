import type { Inventory } from "#src/models/inventory/Inventory";
import type { ItemCategoryRoomMap } from "#src/models/inventory/ItemCategoryRoomMap";
import type { MaterialData } from "#src/models/inventory/MaterialData";
import type { MaterialSourcePlace } from "#src/models/wildlife/MaterialSourcePlace";

import { addInventoryItem } from "#src/services/inventory/addInventoryItem";
import { getItemDefinition } from "#src/services/inventory/getItemDefinition";

// A material source picked up into the bag as its item, once: the bag takes it and the source is taken out of the world
// With it, which `isPicked` says. One the bag has no room for stays where it lies, and what the bag has no room for is
// Counted as overflow
export const pickUpMaterialSource = (
  materialSources: readonly MaterialSourcePlace[],
  placeId: string,
  inventory: Inventory,
  names: Readonly<Record<string, string>>,
  materialDataMap: ReadonlyMap<number, MaterialData>,
  itemRooms: ItemCategoryRoomMap,
): { inventory: Inventory; isPicked: boolean; overflow: number } => {
  const place = materialSources.find(({ id }) => id === placeId);
  if (!place) return { inventory, isPicked: false, overflow: 0 };
  const addition = addInventoryItem(
    inventory,
    getItemDefinition(place.kind.itemId, names, materialDataMap),
    1,
    itemRooms,
  );
  return { inventory: addition.inventory, isPicked: addition.overflow === 0, overflow: addition.overflow };
};
