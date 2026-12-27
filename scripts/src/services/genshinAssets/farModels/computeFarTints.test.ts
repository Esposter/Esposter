import type { FarMatch } from "#src/models/genshinAssets/farModels/FarMatch";

import { computeFarTints } from "#src/services/genshinAssets/farModels/computeFarTints";
import { describe, expect, test } from "vitest";

describe(computeFarTints, () => {
  const match: FarMatch = { colour: [1, 0.5, 0.5], farColour: [0.5, 0.5, 0.25] };
  const outlier: FarMatch = { colour: [1, 1, 1], farColour: [1, 0, 0] };
  const tint = [0.5, 1, 0.5];

  test("a tile's tint is the middle colour the game bakes over the middle one its material paints", () => {
    expect.hasAssertions();

    expect(computeFarTints([["a", { b: [...Array.from({ length: 8 }, () => match), outlier] }]])).toStrictEqual({
      partTints: { a: { b: tint } },
      tileTints: {},
    });
  });

  test("a tile too few points of a part share is not read", () => {
    expect.hasAssertions();

    expect(computeFarTints([["a", { b: [match] }]])).toStrictEqual({ partTints: { a: {} }, tileTints: {} });
  });

  test("a tile enough parts wear is read for the parts no far model shows", () => {
    expect.hasAssertions();

    const matches = { b: Array.from({ length: 8 }, () => match) };

    expect(
      computeFarTints([
        ["a", matches],
        ["c", matches],
        ["d", matches],
      ]).tileTints,
    ).toStrictEqual({ b: tint });
  });

  test("a tile whose points the game bakes in different colours is two surfaces, and is not read", () => {
    expect.hasAssertions();

    const matches = { b: Array.from({ length: 8 }, (_match, index) => (index % 2 === 0 ? match : outlier)) };

    expect(computeFarTints([["a", matches]])).toStrictEqual({ partTints: { a: {} }, tileTints: {} });
  });

  test("a tile its parts are tinted apart is read for none but them", () => {
    expect.hasAssertions();

    const createMatches = (value: number) => ({
      b: Array.from({ length: 8 }, (): FarMatch => ({ colour: [1, 1, 1], farColour: [value, value, value] })),
    });

    expect(
      computeFarTints([
        ["a", createMatches(0)],
        ["c", createMatches(0.5)],
        ["d", createMatches(1)],
      ]).tileTints,
    ).toStrictEqual({});
  });
});
