import { interpolateValues } from "#src/services/genshinAssets/fit/interpolateValues";
import { describe, expect, test } from "vitest";

describe(interpolateValues, () => {
  test("a rotation blends by the shorter arc, so a quaternion and its negation are the same rotation", () => {
    expect.hasAssertions();

    expect(
      interpolateValues(
        [
          [0, 0, 0, 1],
          [0, 0, 0, -1],
        ],
        0.5,
        true,
      ),
    ).toStrictEqual([0, 0, 0, 1]);
  });
});
