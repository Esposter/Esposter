import { DesertRuinPieceKind } from "#src/models/sumeru/DesertRuinPieceKind";
import { createDesertRuinGeometry } from "#src/services/sumeru/createDesertRuinGeometry";
import { Box3, Vector3 } from "three";
import { describe, expect, test } from "vitest";

describe(createDesertRuinGeometry, () => {
  test("stands each piece at its position on the ground", () => {
    expect.hasAssertions();

    const geometry = createDesertRuinGeometry([
      { baseRadius: 1, height: 1, kind: DesertRuinPieceKind.Obelisk, position: { x: 1, z: -1 } },
    ]);
    geometry.computeBoundingBox();
    const center = (geometry.boundingBox ?? new Box3()).getCenter(new Vector3());

    expect(center.x).toBeCloseTo(1);
    expect(center.z).toBeCloseTo(-1);
  });
});
