import type { Vector } from "#src/models/shared/Vector";

// The colour, in linear light, at a point on a face of a mesh: the face by its index among the mesh's, and the point by
// Its weights over the face's corners
export type FaceColourReader = (face: number, weights: Readonly<Vector>) => Vector;
