import { checkIsHalvingCloser } from "#src/services/genshinAssets/fit/checkIsHalvingCloser";
import { describe, expect, test } from "vitest";

describe(checkIsHalvingCloser, () => {
  const whole = { area: 2, distance: 1, missShare: 0.1 };
  const half = { area: 1, distance: 0, missShare: 0 };

  test("halves that hold the whole piece closer are a better fit", () => {
    expect.hasAssertions();

    expect(checkIsHalvingCloser(whole, [half, half])).toBe(true);
  });

  test("halves that miss less of a piece as near to it are a better fit", () => {
    expect.hasAssertions();

    expect(
      checkIsHalvingCloser(
        whole,
        [half, half].map((piece) => ({ ...piece, distance: 1 })),
      ),
    ).toBe(true);
  });

  test("a half no loft holds is not counted as a better fit", () => {
    expect.hasAssertions();

    expect(checkIsHalvingCloser(whole, [half])).toBe(false);
  });
});
