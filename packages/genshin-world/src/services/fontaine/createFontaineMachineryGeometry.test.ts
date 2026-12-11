import { FONTAINE_GEAR_DEPTH, FONTAINE_GEAR_SPACING_RATIO } from "#src/services/fontaine/constants";
import { createFontaineMachineryGeometry } from "#src/services/fontaine/createFontaineMachineryGeometry";
import { assert, describe, expect, test } from "vitest";

describe(createFontaineMachineryGeometry, () => {
  test("rows its gears on the ground, centred on the origin", () => {
    expect.hasAssertions();

    const GEAR_COUNT = 2;
    const GEAR_RADIUS = 1;
    const geometry = createFontaineMachineryGeometry({ gearCount: GEAR_COUNT, gearRadius: GEAR_RADIUS });
    geometry.computeBoundingBox();
    assert.exists(geometry.boundingBox);
    const box = geometry.boundingBox;
    const halfRow = ((GEAR_COUNT - 1) / 2) * GEAR_RADIUS * FONTAINE_GEAR_SPACING_RATIO + GEAR_RADIUS;

    expect(box.min.x).toBeCloseTo(-halfRow);
    expect(box.max.x).toBeCloseTo(halfRow);
    expect(box.min.y).toBeCloseTo(0);
    expect(box.max.y).toBeCloseTo(2 * GEAR_RADIUS);
    expect(box.max.z).toBeCloseTo(FONTAINE_GEAR_DEPTH / 2);
  });
});
