import { checkIsTreePrefab } from "#src/services/windrise/checkIsTreePrefab";
import { describe, expect, test } from "vitest";

describe(checkIsTreePrefab, () => {
  test("a tree stump is a plant drawn as a dome, not a tree drawn as the oak's impostor", () => {
    expect.hasAssertions();

    const places = [{ position: { x: 4, z: -2 }, rotation: 0.5, scale: [1, 1, 1] }];

    expect(
      [
        { name: "Stages_Tree_01_Lod1", places },
        { name: "Stages_TreeStump_02_Vo", places },
      ].map((plant) => checkIsTreePrefab(plant)),
    ).toStrictEqual([true, false]);
  });
});
