import type { SafetensorsTensor } from "#src/models/SafetensorsTensor";

import { describe } from "vitest";

// A tensor of the given shape, its values in row-major order
export const createTensor = (shape: number[], values: number[]): SafetensorsTensor => ({
  data: Float32Array.from(values),
  shape,
});

describe.todo("createTensor");
