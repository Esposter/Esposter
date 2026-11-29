import type { MockObjectCursor } from "#src/models/MockObjectCursor";

// Rows already read, whole or as the arrays of column values a raw statement reads
export const createCursor = (rows: unknown[]): MockObjectCursor => {
  const iterator = rows[Symbol.iterator]();
  return { next: () => iterator.next(), toArray: () => rows };
};
