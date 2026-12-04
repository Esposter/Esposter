import type { OrderedValueSet } from "#src/util/types/OrderedValueSet";

import { getKeys } from "#src/util/object/getKeys";
import { describe, expect, test } from "vitest";

describe(getKeys, () => {
  test("reads an ordered set's keys in declaration order", () => {
    expect.hasAssertions();

    expect(getKeys({ B: "b", A: "a" } as const satisfies OrderedValueSet)).toStrictEqual(["B", "A"]);
  });
});
