import type { DeepOptionalUndefined } from "#src/internal/util/types/DeepOptionalUndefined";
import type { Primitive } from "type-fest";

import { describe, expect, expectTypeOf, test } from "vitest";

describe("deepOptionalUndefined type", () => {
  // A value that may be a date, a primitive or an open record, so each case keeps the union whole
  type DateOrPrimitiveOrRecord = Date | Primitive | Record<string, unknown>;

  test("retains type", () => {
    expect.hasAssertions();

    expectTypeOf<DeepOptionalUndefined<DateOrPrimitiveOrRecord>>().toEqualTypeOf<DateOrPrimitiveOrRecord>();
  });

  test("retains nested type", () => {
    expect.hasAssertions();

    expectTypeOf<DeepOptionalUndefined<{ "": DateOrPrimitiveOrRecord }>>().toEqualTypeOf<{
      ""?: DateOrPrimitiveOrRecord;
    }>();
  });

  test("optionalizes property", () => {
    expect.hasAssertions();

    expectTypeOf<DeepOptionalUndefined<Record<"", undefined | unknown>>>().toEqualTypeOf<{ ""?: unknown }>();
  });

  test("optionalizes nested property", () => {
    expect.hasAssertions();

    expectTypeOf<DeepOptionalUndefined<Record<"", Record<"", undefined | unknown>>>>().toEqualTypeOf<{
      "": { ""?: unknown };
    }>();
  });
});
