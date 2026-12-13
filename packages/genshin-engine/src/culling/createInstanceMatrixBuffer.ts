import type { Matrix4 } from "three";

import { CULLING_MATRIX_COLUMN_COUNT, CULLING_MATRIX_ELEMENT_COUNT } from "#src/culling/constants";
import { StorageBufferAttribute } from "three/webgpu";

// Each matrix written into its instance's place in the buffer, then the buffer marked for upload. The buffer's array is
// Typed as any typed array, so the write goes through a Float32Array over the same bytes, which is the one
// `createInstanceMatrixBuffer` makes
export const writeInstanceMatrices = (attribute: StorageBufferAttribute, matrices: Matrix4[]): void => {
  const elements = new Float32Array(attribute.array.buffer);
  for (const [index, matrix] of matrices.entries()) elements.set(matrix.elements, index * CULLING_MATRIX_ELEMENT_COUNT);
  attribute.needsUpdate = true;
};

// The matrices of a set of instances in one storage buffer, each one's elements in column order and the instances one
// After another, so the matrix read takes each column from four consecutive vec4s. Written again by
// `writeInstanceMatrices` when the instances move
export const createInstanceMatrixBuffer = (matrices: Matrix4[]): StorageBufferAttribute => {
  const attribute = new StorageBufferAttribute(
    new Float32Array(matrices.length * CULLING_MATRIX_ELEMENT_COUNT),
    CULLING_MATRIX_COLUMN_COUNT,
  );
  writeInstanceMatrices(attribute, matrices);
  return attribute;
};
