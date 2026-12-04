import type { OrderedValueSet } from "#src/util/types/OrderedValueSet";

import { describe, expect, expectTypeOf, test } from "vitest";

describe("orderedValueSet type", () => {
  test("a set whose keys are names", () => {
    expect.hasAssertions();

    expectTypeOf<{ readonly A: 1; readonly B: "b" }>().toExtend<OrderedValueSet>();
  });

  test("a set with an integer-like key, which JavaScript enumerates first", () => {
    expect.hasAssertions();

    expectTypeOf<{ readonly "1": "b"; readonly A: "a" }>().not.toExtend<OrderedValueSet>();
  });
});
