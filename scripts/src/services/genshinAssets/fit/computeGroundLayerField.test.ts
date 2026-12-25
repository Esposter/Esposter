import { computeGroundLayerField } from "#src/services/genshinAssets/fit/computeGroundLayerField";
import { describe, expect, test } from "vitest";

describe(computeGroundLayerField, () => {
  const points = [
    { layer: "A", x: 0, z: 0 },
    { layer: "A", x: 1, z: 0 },
    { layer: "B", x: 2, z: 0 },
  ];

  test("splats each point onto its nodes by nearness and floods the nodes no point reaches", () => {
    expect.hasAssertions();

    expect(
      computeGroundLayerField(points, { cellSize: 2, isFlooded: true, origin: [0, 0], size: [3, 2] }),
    ).toStrictEqual({
      cellSize: 2,
      layers: { A: [1, 0.33, 0.33, 1, 0.33, 0.33], B: [0, 0.67, 0.67, 0, 0.67, 0.67] },
      origin: [0, 0],
      size: [3, 2],
    });
  });

  test("leaves a node no point reaches with no share where it is not flooded", () => {
    expect.hasAssertions();

    expect(
      computeGroundLayerField(points, { cellSize: 2, isFlooded: false, origin: [0, 0], size: [3, 2] }).layers,
    ).toStrictEqual({ A: [1, 0.33, 0, 0, 0, 0], B: [0, 0.67, 0, 0, 0, 0] });
  });
});
