import { GCG_DIE_FACES } from "#src/services/gcg/constants";
import { describe } from "vitest";

// A random source that rolls the given die face in turn, each as the middle of its slice of the faces
export const createFaceRandom = (faceIndices: number[]): (() => number) => {
  const values = faceIndices.map((faceIndex) => (faceIndex + 0.5) / GCG_DIE_FACES.length);
  return () => values.shift() ?? 0;
};

describe.todo("createFaceRandom");
