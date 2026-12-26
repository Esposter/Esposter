import { toSceneParts } from "#src/services/genshinAssets/fit/toSceneParts";
import { describe, expect, test } from "vitest";

describe(toSceneParts, () => {
  const mesh = "Stages_MdGoddess01_Base_Lod0";
  const createPlacement = (material: string) => ({
    materials: [material],
    mesh,
    position: [0, 0, 0] as [number, number, number],
    rotation: [0, 0, 0, 1] as [number, number, number, number],
    scale: [1, 1, 1] as [number, number, number],
  });

  test("a mesh drawn in two sets of materials is two parts, each its own wherever it stands", () => {
    expect.hasAssertions();

    const parts = toSceneParts(["a", "b", "a"].map((material) => createPlacement(material)));

    expect(parts.map(({ part }) => part)).toStrictEqual([mesh, `${mesh}#2`, mesh]);
  });
});
