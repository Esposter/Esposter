import { subtractTypeBenchCounts } from "#src/services/benchTypes/subtractTypeBenchCounts";
import { describe, expect, test } from "vitest";

describe(subtractTypeBenchCounts, () => {
  test("a case's counts less the baseline's, per count", () => {
    expect.hasAssertions();

    expect(subtractTypeBenchCounts({ instantiations: 3, types: 2 }, { instantiations: 1, types: 1 })).toStrictEqual({
      instantiations: 2,
      types: 1,
    });
  });
});
