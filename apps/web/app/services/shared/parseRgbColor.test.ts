import { MAX_COLOR_CHANNEL } from "#src/services/shared/constants";
import { parseRgbColor } from "#src/services/shared/parseRgbColor";
import { describe, expect, test } from "vitest";

describe(parseRgbColor, () => {
  test("a colour the browser computes in rgb is read as its sRGB channels", () => {
    expect.hasAssertions();

    expect(parseRgbColor(`rgb(${MAX_COLOR_CHANNEL}, 0, 0)`)).toStrictEqual([1, 0, 0]);
  });

  test("a translucent colour is read as nothing", () => {
    expect.hasAssertions();

    expect(parseRgbColor("rgba(0, 0, 0, 0)")).toBeUndefined();
  });

  test("a colour the browser computes in another space is read as nothing", () => {
    expect.hasAssertions();

    expect(parseRgbColor("oklch(0 0 0)")).toBeUndefined();
  });
});
