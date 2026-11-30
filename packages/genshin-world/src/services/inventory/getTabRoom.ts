import type { InventoryItem } from "#src/models/inventory/InventoryItem";
import type { ItemCategoryRoomMap } from "#src/models/inventory/ItemCategoryRoomMap";
import type { ItemCategory } from "genshin-interface";

import { countCategoryPieces } from "#src/services/inventory/countCategoryPieces";

// The room a tab has left in the bag: its room in the game's rooms less the pieces the bag already holds, unbounded
// Where the tab has no room of its own
export const getTabRoom = (items: InventoryItem[], category: ItemCategory, itemRooms: ItemCategoryRoomMap): number => {
  const categoryRoom = itemRooms[category];
  return categoryRoom === undefined ? Infinity : categoryRoom - countCategoryPieces(items, category);
};
