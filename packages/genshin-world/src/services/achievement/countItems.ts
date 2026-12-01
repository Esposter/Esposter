import type { InventoryItem } from "#src/models/inventory/InventoryItem";

export const countItems = (items: readonly InventoryItem[]): Map<number, number> => {
  const counts = new Map<number, number>();
  for (const { definition, quantity } of items) counts.set(definition.id, (counts.get(definition.id) ?? 0) + quantity);
  return counts;
};
