import { getScatteredPlants } from "#src/services/windrise/getScatteredPlants";
import { describe, expect, test } from "vitest";

describe(getScatteredPlants, () => {
  test("the oak stands only as its landmark", () => {
    expect.hasAssertions();

    const places = [{ position: { x: 4, z: -2 }, rotation: 0.5, scale: [1, 1, 1] }];

    expect(
      getScatteredPlants([
        { name: "Stages_Unique_CyTree01_Lod2", places },
        { name: "Stages_SGrass12_Vo", places },
        { name: "Stages_Unique_CyTree01_Lod1", places },
      ]).map(({ name }) => name),
    ).toStrictEqual(["Stages_SGrass12_Vo"]);
  });
});
