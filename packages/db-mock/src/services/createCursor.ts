import type { MockObjectCursor } from "#src/models/MockObjectCursor";

// The rows of a statement as the driver reads them: one at a time, whole, or as arrays of column values
export const createCursor = (rows: unknown[]): MockObjectCursor => {
  const iterator = rows[Symbol.iterator]();
  return { next: () => iterator.next(), toArray: () => rows };
};
