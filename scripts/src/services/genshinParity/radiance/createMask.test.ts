import { describe } from "vitest";

// A one-row frame of the masks, one value per pixel
export const createMask = (values: number[]): Float32Array => Float32Array.from(values);

describe.todo("createMask");
