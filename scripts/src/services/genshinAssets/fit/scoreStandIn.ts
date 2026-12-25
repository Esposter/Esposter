import type { MeshSample } from "#src/models/genshinAssets/fit/MeshSample";
import type { Vector } from "#src/models/shared/Vector";

import { computeSurfaceError } from "#src/services/genshinAssets/fit/computeSurfaceError";
import { sampleMeshSurface } from "#src/services/genshinAssets/fit/sampleMeshSurface";
import { SHAPE_NORMAL_GATE_DEGREES } from "#src/services/genshinParity/passes/constants";

// How far a candidate stand-in lies from the surface it stands for, as one score, the lower the nearer: its distance
// Over `distanceMetres` plus its angle over what the shape pass holds a stand-in to. The stand-in is sampled from its
// Mesh at `count` points with `random`, and the target is read from `samples`
export const scoreStandIn = (
  samples: readonly MeshSample[],
  standIn: { faces: readonly Vector[]; vertices: readonly Vector[] },
  count: number,
  random: () => number,
  distanceMetres: number,
): number => {
  const { angle, distance } = computeSurfaceError(
    samples,
    sampleMeshSurface(standIn.vertices, standIn.faces, count, random),
  );
  return distance / distanceMetres + angle / SHAPE_NORMAL_GATE_DEGREES;
};
