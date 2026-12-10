import { parsePositiveInteger } from "#src/services/shared/parsePositiveInteger";
import { describe, expect, test } from "vitest";

describe(parsePositiveInteger, () => {
  test("reads a whole number above zero", () => {
    expect.hasAssertions();

    expect(parsePositiveInteger("1")).toBe(1);
  });

  test.each(["", "0", "-1", "1.5", "a", undefined])("refuses %s", (text) => {
    expect.hasAssertions();

    expect(parsePositiveInteger(text)).toBeUndefined();
  });
});
