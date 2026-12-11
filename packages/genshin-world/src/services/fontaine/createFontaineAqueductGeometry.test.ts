import {
  FONTAINE_AQUEDUCT_CHANNEL_HEIGHT,
  FONTAINE_AQUEDUCT_PIER_WIDTH,
  FONTAINE_AQUEDUCT_SPRING_HEIGHT,
} from "#src/services/fontaine/constants";
import { createFontaineAqueductGeometry } from "#src/services/fontaine/createFontaineAqueductGeometry";
import { assert, describe, expect, test } from "vitest";

describe(createFontaineAqueductGeometry, () => {
  test("an aqueduct is a kit piece of its own", () => {
    expect.hasAssertions();

    const ARCH_COUNT = 3;
    const ARCH_SPACING = 6;
    const geometry = createFontaineAqueductGeometry({ archCount: ARCH_COUNT, archSpacing: ARCH_SPACING });
    geometry.computeBoundingBox();
    assert.exists(geometry.boundingBox);
    const box = geometry.boundingBox;
    const archRadius = ARCH_SPACING / 2 - FONTAINE_AQUEDUCT_PIER_WIDTH / 2;

    expect(box.min.y).toBeCloseTo(0);
    expect(box.min.x).toBeCloseTo(-FONTAINE_AQUEDUCT_PIER_WIDTH / 2);
    expect(box.max.x).toBeCloseTo(ARCH_COUNT * ARCH_SPACING + FONTAINE_AQUEDUCT_PIER_WIDTH / 2);
    expect(box.max.y).toBeCloseTo(FONTAINE_AQUEDUCT_SPRING_HEIGHT + archRadius + FONTAINE_AQUEDUCT_CHANNEL_HEIGHT);
  });
});
