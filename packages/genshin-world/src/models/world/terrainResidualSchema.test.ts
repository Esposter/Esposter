import { terrainResidualSchema } from "#src/models/world/terrainResidualSchema";
import { describe, expect, test } from "vitest";

describe("terrainResidualSchema", () => {
  test("refuses a fade whose weights do not hold one per node of its grid", () => {
    expect.hasAssertions();

    const residual = {
      amplitude: 1,
      fade: { cellSize: 1, clearings: [], origin: [0, 0], size: [2, 2], weights: [0, 0, 0, 0] },
      octaves: 1,
      scale: 1,
      seed: 0,
    };

    expect({
      accepted: terrainResidualSchema.safeParse(residual).success,
      refused: terrainResidualSchema.safeParse({ ...residual, fade: { ...residual.fade, weights: [0, 0, 0] } }).success,
    }).toStrictEqual({ accepted: true, refused: false });
  });
});
