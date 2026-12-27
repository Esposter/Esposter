import { createFarColourFinder } from "#src/services/genshinAssets/farModels/createFarColourFinder";
import { describe, expect, test } from "vitest";

describe(createFarColourFinder, () => {
  const place = [1, 1, 1] as const;
  const up = [0, 1, 0] as const;
  const red = [1, 0, 0] as const;
  const blue = [0, 0, 1] as const;

  test("reads the colour of the surface that stands at a point and looks the same way", () => {
    expect.hasAssertions();

    const findFarColour = createFarColourFinder(new Float32Array([...place, ...up, ...red]));

    expect(findFarColour(place, up)).toStrictEqual([1, 0, 0]);
    expect(findFarColour(place, [1, 0, 0])).toBeUndefined();
    expect(findFarColour([0, 0, 0], up)).toBeUndefined();
  });

  test("reads none where two surfaces of different colours meet", () => {
    expect.hasAssertions();

    const findFarColour = createFarColourFinder(new Float32Array([...place, ...up, ...red, ...place, ...up, ...blue]));

    expect(findFarColour(place, up)).toBeUndefined();
  });
});
