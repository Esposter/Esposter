import { MATRIX_SIZE } from "#src/services/constants";
import { Matrix4 } from "three";

// Matrices held as sixteen numbers each, one after another, each as its own
export const toMatrices = (matrices: Float32Array): Matrix4[] =>
  Array.from({ length: matrices.length / MATRIX_SIZE }, (_matrix, index) =>
    new Matrix4().fromArray(matrices, index * MATRIX_SIZE),
  );
