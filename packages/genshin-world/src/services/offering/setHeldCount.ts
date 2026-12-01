// Sets the count held of an item, an item held none of being left out of the counts
export const setHeldCount = (
  heldCounts: Readonly<Record<string, number>>,
  itemId: number,
  count: number,
): Record<string, number> => {
  const nextHeldCounts: Record<string, number> = { ...heldCounts, [itemId]: count };
  if (count <= 0) delete nextHeldCounts[itemId];
  return nextHeldCounts;
};
