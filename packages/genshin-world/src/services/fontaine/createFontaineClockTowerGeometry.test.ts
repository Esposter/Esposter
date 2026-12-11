import { FONTAINE_CLOCK_FACE_DEPTH } from "#src/services/fontaine/constants";
import { createFontaineClockTowerGeometry } from "#src/services/fontaine/createFontaineClockTowerGeometry";
import { assert, describe, expect, test } from "vitest";

describe(createFontaineClockTowerGeometry, () => {
  test("stands on the origin at its height, with its face proud of the front", () => {
    expect.hasAssertions();

    const HEIGHT = 2;
    const WIDTH = 1;
    const geometry = createFontaineClockTowerGeometry({ height: HEIGHT, width: WIDTH });
    geometry.computeBoundingBox();
    assert.exists(geometry.boundingBox);
    const box = geometry.boundingBox;

    expect(box.min.y).toBeCloseTo(0);
    expect(box.max.y).toBeCloseTo(HEIGHT);
    expect(box.max.x).toBeCloseTo(WIDTH / 2);
    expect(box.min.z).toBeCloseTo(-WIDTH / 2);
    expect(box.max.z).toBeCloseTo(WIDTH / 2 + FONTAINE_CLOCK_FACE_DEPTH / 2);
  });
});
