import { createPlacedMeshFiller } from "#src/renderer/createPlacedMeshFiller";
import { fillPlacedMesh } from "#src/renderer/fillPlacedMesh";
import { BoxGeometry, Matrix4, MeshBasicMaterial, SphereGeometry } from "three";
import { describe, expect, test } from "vitest";

describe(createPlacedMeshFiller, () => {
  const matrices = [new Matrix4().makeTranslation(1, 0, 0), new Matrix4().makeTranslation(2, 0, 0)];
  const lastMatrix = new Matrix4().makeTranslation(3, 0, 0);
  const createFiller = () =>
    createPlacedMeshFiller(
      [
        { geometry: new BoxGeometry(), matrices },
        { geometry: new SphereGeometry(), matrices: [lastMatrix] },
      ],
      new MeshBasicMaterial(),
    );

  test("places every copy of every geometry where its matrix sets it", () => {
    expect.hasAssertions();

    const filler = createFiller();
    const isLeft = fillPlacedMesh(filler);

    expect(isLeft).toBe(false);
    expect([0, 1, 2].map((copy) => filler.mesh.getMatrixAt(copy, new Matrix4()))).toStrictEqual([
      ...matrices,
      lastMatrix,
    ]);
    expect([0, 1, 2].map((copy) => filler.mesh.getGeometryIdAt(copy))).toStrictEqual([0, 0, 1]);
  });

  test("places one geometry once its time is up, and the rest as it is asked again", () => {
    expect.hasAssertions();

    const filler = createFiller();
    const isLeft = fillPlacedMesh(filler, 0);
    const firstCount = filler.mesh.instanceCount;
    fillPlacedMesh(filler, 0);

    expect(isLeft).toBe(true);
    expect(firstCount).toBe(matrices.length);
    expect(filler.mesh.instanceCount).toBe(matrices.length + 1);
  });
});
