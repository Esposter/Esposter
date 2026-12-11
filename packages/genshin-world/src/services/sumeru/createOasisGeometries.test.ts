import { OASIS_CROWN_HEIGHT, OASIS_PALM_HEIGHT, OASIS_WATER_LEVEL } from "#src/services/sumeru/constants";
import { createOasisGeometries } from "#src/services/sumeru/createOasisGeometries";
import { Box3 } from "three";
import { describe, expect, test } from "vitest";

describe(createOasisGeometries, () => {
  test("an oasis holds water and palms", () => {
    expect.hasAssertions();

    // Wider than a palm's crown, so a palm standing at the centre would not reach past the pond's rim
    const POND_RADIUS = 5;
    const POSITION = { x: 1, z: -1 };
    const { palmGeometry, waterGeometry } = createOasisGeometries({
      palmCount: 3,
      pondRadius: POND_RADIUS,
      position: POSITION,
    });
    waterGeometry.computeBoundingBox();
    palmGeometry.computeBoundingBox();
    const water = waterGeometry.boundingBox ?? new Box3();
    const palms = palmGeometry.boundingBox ?? new Box3();

    expect(water.max.x - water.min.x).toBeCloseTo(POND_RADIUS * 2);
    expect((water.min.x + water.max.x) / 2).toBeCloseTo(POSITION.x);
    expect(water.max.y).toBeCloseTo(OASIS_WATER_LEVEL);
    expect(palms.max.y).toBeCloseTo(OASIS_WATER_LEVEL + OASIS_PALM_HEIGHT + OASIS_CROWN_HEIGHT);
    expect(palms.min.x).toBeLessThan(water.min.x);
    expect(palms.max.x).toBeGreaterThan(water.max.x);
  });
});
