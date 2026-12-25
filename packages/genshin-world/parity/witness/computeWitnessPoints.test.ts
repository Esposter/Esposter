import type { SceneWitness } from "#src/models/scene/SceneWitness";

import { computeWitnessPoints } from "#parity/witness/computeWitnessPoints";
import { BoxGeometry, Group, InstancedMesh, Matrix4, MeshBasicMaterial } from "three";
import { describe, expect, test } from "vitest";

describe(computeWitnessPoints, () => {
  const MESH = "a";

  test("reads a mesh's box over all its materials at the placement nearest the point, not over every copy", () => {
    expect.hasAssertions();

    // Two copies ten metres apart, each a unit cube in one material with another standing on it in a second
    const matrices = [new Matrix4(), new Matrix4().makeTranslation(10, 0, 0)];
    const family = new Group();
    for (const geometry of [new BoxGeometry(), new BoxGeometry().translate(0, 1, 0)]) {
      const mesh = new InstancedMesh(geometry, new MeshBasicMaterial(), matrices.length);
      mesh.name = MESH;
      for (const [index, matrix] of matrices.entries()) mesh.setMatrixAt(index, matrix);
      family.add(mesh);
    }
    const parts = new Group().add(family);
    const points = computeWitnessPoints({ parts } as unknown as SceneWitness, [
      { mesh: MESH, share: [1, 1, 0.5] },
      { mesh: MESH, near: [9, 0, 0], share: [1, 1, 0.5] },
    ]);

    expect(points).toStrictEqual([
      [0.5, 1.5, 0],
      [10.5, 1.5, 0],
    ]);
  });
});
