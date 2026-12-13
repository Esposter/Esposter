import type { Matrix4 } from "three";
import type { StorageBufferAttribute } from "three/webgpu";

import { CULLING_MATRIX_ELEMENT_COUNT } from "#src/culling/constants";

// Each matrix written into its instance's place in the buffer, then the buffer marked for upload. The buffer's array is
// Typed as any typed array, so the write goes through a Float32Array over the same bytes, which is the one
// `createInstanceMatrixBuffer` makes
export const writeInstanceMatrices = (attribute: StorageBufferAttribute, matrices: Matrix4[]): void => {
  const elements = new Float32Array(attribute.array.buffer);
  for (const [index, matrix] of matrices.entries()) elements.set(matrix.elements, index * CULLING_MATRIX_ELEMENT_COUNT);
  attribute.needsUpdate = true;
};
