import { describe, expect } from "vitest";

// The two entries an append of one instance leaves: distinct ids, and the same fields once the id and timestamps
// Are aligned
export const expectDistinctCopies = <T extends { createdAt: unknown; id: string; updatedAt: unknown }>(
  first: T,
  second: T,
) => {
  expect(first.id).not.toBe(second.id);
  expect(first).toStrictEqual(
    Object.assign(second, { createdAt: first.createdAt, id: first.id, updatedAt: first.updatedAt }),
  );
};

describe.todo("expectDistinctCopies");
