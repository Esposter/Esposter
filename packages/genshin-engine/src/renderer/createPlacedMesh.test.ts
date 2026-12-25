import { createPlacedMesh } from "#src/renderer/createPlacedMesh";
import { BoxGeometry, Matrix4, MeshBasicMaterial, SphereGeometry } from "three";
import { describe, expect, test } from "vitest";

describe(createPlacedMesh, () => {
  test("places every copy of every geometry where its matrix sets it", () => {
    expect.hasAssertions();

    const matrices = [new Matrix4().makeTranslation(1, 0, 0), new Matrix4().makeTranslation(2, 0, 0)];
    const lastMatrix = new Matrix4().makeTranslation(3, 0, 0);
    const mesh = createPlacedMesh(
      [
        { geometry: new BoxGeometry(), matrices },
        { geometry: new SphereGeometry(), matrices: [lastMatrix] },
      ],
      new MeshBasicMaterial(),
    );

    expect(mesh.instanceCount).toBe(3);
    expect([0, 1, 2].map((copy) => mesh.getMatrixAt(copy, new Matrix4()))).toStrictEqual([...matrices, lastMatrix]);
    expect([0, 1, 2].map((copy) => mesh.getGeometryIdAt(copy))).toStrictEqual([0, 0, 1]);
  });
});
