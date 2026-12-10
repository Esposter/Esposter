import { formatAge } from "#src/services/shared/formatAge";
import { describe, expect, test } from "vitest";

describe(formatAge, () => {
  test("reads an age under an hour in minutes", () => {
    expect.hasAssertions();

    expect(formatAge(Temporal.Duration.from({ minutes: 1, seconds: 30 }).total("milliseconds"))).toBe("1 min");
  });

  test("reads an age of an hour or more in whole hours", () => {
    expect.hasAssertions();

    expect(formatAge(Temporal.Duration.from({ hours: 1, minutes: 30 }).total("milliseconds"))).toBe("1 h");
  });

  test("reads a stamp ahead of the reader's clock as no age", () => {
    expect.hasAssertions();

    expect(formatAge(-1)).toBe("0 min");
  });
});
