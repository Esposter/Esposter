import type { GroundLayerField } from "#src/models/terrain/GroundLayerField";

import { GroundLayer } from "#src/models/terrain/GroundLayer";
import { checkIsGroundPainted } from "#src/terrain/checkIsGroundPainted";
import { describe, expect, test } from "vitest";

describe(checkIsGroundPainted, () => {
  const field: GroundLayerField = {
    cellSize: 2,
    layers: { [GroundLayer.Rock]: [0, 0], [GroundLayer.Snow]: [1, 0] },
    origin: [0, 0],
    size: [2, 1],
  };

  test.each([
    ["on a node some layer covers", 0, 0, true],
    ["on a node no layer covers", 2, 0, false],
    ["past the grid", -2, 0, false],
  ])("%s", (_name, x, z, expected) => {
    expect.hasAssertions();

    expect(checkIsGroundPainted(field, x, z)).toBe(expected);
  });
});
