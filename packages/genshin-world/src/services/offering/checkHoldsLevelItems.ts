import type { OfferingLevelItem } from "#src/models/offering/OfferingLevelItem";

// Whether the counts hold every item a level takes, each in the count it takes
export const checkHoldsLevelItems = (
  heldCounts: Readonly<Record<string, number>>,
  items: OfferingLevelItem[],
): boolean => items.every(({ itemCount, itemId }) => (heldCounts[itemId] ?? 0) >= itemCount);
