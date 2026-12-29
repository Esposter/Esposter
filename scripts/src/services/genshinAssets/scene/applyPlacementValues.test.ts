import type { DrawnScene } from "#src/models/genshinAssets/scene/DrawnScene";
import type { PlacementValues } from "#src/models/genshinAssets/world/PlacementValues";
import type { SceneMaterial } from "genshin-engine";

import { applyPlacementValues } from "#src/services/genshinAssets/scene/applyPlacementValues";
import { getNameHash } from "#src/services/genshinAssets/shared/getNameHash";
import { describe, expect, test } from "vitest";

const createPlacement = (
  materials: string[],
  placementValues?: PlacementValues[],
): DrawnScene["placements"][number] => ({
  father: "",
  materials,
  mesh: "",
  name: "",
  position: [0, 0, 0],
  root: "",
  rotation: [0, 0, 0, 1],
  scale: [1, 1, 1],
  values: placementValues,
});

describe(applyPlacementValues, () => {
  const material: SceneMaterial = {
    colors: { _Color: [1, 1, 1, 1] },
    floats: { _Alpha: 1 },
    keywords: [],
    name: "a",
    textures: {},
  };
  const values: PlacementValues = {
    colors: { [getNameHash("_Color")]: [0, 0, 1, 1] },
    // The second is a property the material does not hold
    floats: { [getNameHash("_Alpha")]: 0.5, [getNameHash("_Other")]: 2 },
    materialIndex: -1,
  };

  test("draws a placement that sets values in a material of its own, one for all that set the same", () => {
    expect.hasAssertions();

    const { materials, placements } = applyPlacementValues({
      materials: { a: material },
      placements: [createPlacement(["a"]), createPlacement(["a"], [values]), createPlacement(["a"], [values])],
    });

    expect(placements.map((placement) => placement.materials)).toStrictEqual([["a"], ["a#1"], ["a#1"]]);
    expect(materials).toStrictEqual({
      a: material,
      "a#1": { ...material, colors: { _Color: [0, 0, 1, 1] }, floats: { _Alpha: 0.5 }, name: "a#1" },
    });
  });

  // Each as a table's float holds it: a fifth, a value past what a small one's rounding loses, and one with no end
  test.each([0.2, 550.1, Infinity])(
    "draws a placement that sets the %s its material holds in that material",
    (held) => {
      expect.hasAssertions();

      const { placements } = applyPlacementValues({
        materials: { a: { ...material, floats: { _Alpha: held } } },
        placements: [
          createPlacement(["a"], [{ ...values, colors: {}, floats: { [getNameHash("_Alpha")]: Math.fround(held) } }]),
        ],
      });

      expect(placements.map((placement) => placement.materials)).toStrictEqual([["a"]]);
    },
  );

  test("sets values on the one material they name", () => {
    expect.hasAssertions();

    const { placements } = applyPlacementValues({
      materials: { a: material },
      placements: [createPlacement(["a", "a"], [{ ...values, materialIndex: 1 }])],
    });

    expect(placements.map((placement) => placement.materials)).toStrictEqual([["a", "a#1"]]);
  });
});
