import { mergeSortedIndexes } from "#src/services/sweeps/ledgerCoverage/mergeSortedIndexes";
import { describe, expect, test } from "vitest";

describe(mergeSortedIndexes, () => {
  test("merges two ascending lists into one ascending list", () => {
    expect.hasAssertions();
    expect(mergeSortedIndexes([0, 2, 5], [1, 3, 4, 6])).toStrictEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  test("an empty list leaves the other as it is", () => {
    expect.hasAssertions();
    expect(mergeSortedIndexes([], [1, 2])).toStrictEqual([1, 2]);
    expect(mergeSortedIndexes([1, 2], [])).toStrictEqual([1, 2]);
  });
});
