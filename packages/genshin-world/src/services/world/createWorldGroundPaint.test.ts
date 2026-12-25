import type { RegionGroundPaint } from "#src/models/world/RegionGroundPaint";

import { createWorldGroundPaint } from "#src/services/world/createWorldGroundPaint";
import { GroundLayer } from "genshin-engine";
import { Color } from "three";
import { describe, expect, test } from "vitest";

// A paint of one layer in its colour, over one node standing at a place along x
const createPaint = (layer: GroundLayer, color: string, x: number): RegionGroundPaint => ({
  colors: { [layer]: color },
  field: { cellSize: 1, layers: { [layer]: [1] }, origin: [x, 0], size: [1, 1] },
});

describe(createWorldGroundPaint, () => {
  const grass = "#00ff00";
  const snow = "#ffffff";

  test.each([
    ["a region's paint where its tiles lie", 10, snow],
    ["Windrise's everywhere else", 0, grass],
  ])("paints %s", (_name, x, expected) => {
    expect.hasAssertions();

    const colors = new Float32Array(3);
    const { writeColor } = createWorldGroundPaint(
      createPaint(GroundLayer.Grass, grass, 0),
      [createPaint(GroundLayer.Snow, snow, 10)],
      "#000000",
      0,
    );
    writeColor(colors, 0, 0, 0, x, 0);

    expect([...colors]).toStrictEqual(new Color(expected).toArray());
  });
});
