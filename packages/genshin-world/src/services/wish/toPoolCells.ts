import type { WishItem } from "#src/models/wish/WishItem";

export const toPoolCells = (items: WishItem[], isFeatured: boolean) =>
  items.map(({ id, name, rarity }) => ({ id, isFeatured, name, rarity }));
