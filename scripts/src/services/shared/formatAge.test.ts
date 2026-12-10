import { MILLISECONDS_PER_MINUTE } from "#src/services/shared/constants";
import { formatAge } from "#src/services/shared/formatAge";
import { describe, expect, test } from "vitest";

describe(formatAge, () => {
  test("reads an age under an hour in minutes", () => {
    expect.hasAssertions();

    expect(formatAge(7 * MILLISECONDS_PER_MINUTE + 30_000)).toBe("7 min");
  });

  test("reads an age of an hour or more in whole hours", () => {
    expect.hasAssertions();

    expect(formatAge(125 * MILLISECONDS_PER_MINUTE)).toBe("2 h");
  });

  test("reads a stamp ahead of the reader's clock as no age", () => {
    expect.hasAssertions();

    expect(formatAge(-1)).toBe("0 min");
  });
});
