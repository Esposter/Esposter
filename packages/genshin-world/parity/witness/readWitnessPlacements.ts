import type { WitnessPlacement } from "#parity/models/witness/WitnessPlacement";
import type { Object3D } from "three";

import { Box3, InstancedMesh, Matrix4, Vector3 } from "three";

// Decimals two materials' matrices of one placement agree to, one read off an object and the other off an instance
const MATRIX_DECIMALS = 2;
// Every place the meshes of a witness's family stand, in the order they are first drawn. The witness draws a mesh's
// Copies as one instanced mesh for each material, so a placement is gathered over the materials that share its matrix
export const readWitnessPlacements = (familyGroup: Object3D): WitnessPlacement[] => {
  const placementMap = new Map<string, WitnessPlacement>();
  const addPlacement = (mesh: string, matrix: Matrix4, box: Box3): void => {
    const key = `${mesh}/${matrix.elements.map((element) => element.toFixed(MATRIX_DECIMALS)).join(",")}`;
    const placement = placementMap.get(key);
    if (placement) placement.box.union(box);
    else placementMap.set(key, { box, mesh, position: new Vector3().setFromMatrixPosition(matrix) });
  };
  for (const part of familyGroup.children) {
    if (!(part instanceof InstancedMesh)) {
      addPlacement(part.name, part.matrixWorld, new Box3().setFromObject(part));
      continue;
    }
    const geometryBox = new Box3().setFromBufferAttribute(part.geometry.getAttribute("position"));
    for (let index = 0; index < part.count; index++) {
      const matrix = part.getMatrixAt(index, new Matrix4()).premultiply(part.matrixWorld);
      addPlacement(part.name, matrix, geometryBox.clone().applyMatrix4(matrix));
    }
  }
  return [...placementMap.values()];
};
