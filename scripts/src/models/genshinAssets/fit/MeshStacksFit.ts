import type { FaceColourReader } from "#src/models/genshinAssets/fit/FaceColourReader";
import type { Vector } from "#src/models/shared/Vector";
import type { StatueStack } from "genshin-engine";

// A mesh fitted as the statue kit's stacks, in the colours its faces are read in
export type MeshStacksFit = (
  vertices: readonly Vector[],
  faces: readonly Vector[],
  readFaceColour: FaceColourReader,
) => StatueStack[];
