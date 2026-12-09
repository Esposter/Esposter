// Inserts an item into a list kept in ascending order of its key, before the first item whose key is greater.
// Items of an equal key keep their order, since the new item goes behind them.
export const insertByOrder = <T>(items: readonly T[], item: T, getOrder: (item: T) => number): T[] => {
  const index = items.findIndex((other) => getOrder(other) > getOrder(item));
  return index === -1 ? [...items, item] : [...items.slice(0, index), item, ...items.slice(index)];
};
