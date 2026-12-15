import { insertByOrder } from "#src/services/shared/insertByOrder";

// Inserts an item at its order's place in a list kept in ascending order of its key, replacing the item already held
// At that order, so an owner that registers again takes its place rather than doubling it
export const insertReplacingByOrder = <T>(items: readonly T[], item: T, getOrder: (item: T) => number): T[] =>
  insertByOrder(
    items.filter((other) => getOrder(other) !== getOrder(item)),
    item,
    getOrder,
  );
