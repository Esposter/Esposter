import type { SurfacePaint } from "#src/models/genshinAssets/fit/SurfacePaint";
import type { Vector } from "#src/models/shared/Vector";

// An exported mesh in its own frame, in three's axes, and what its materials draw at a point on a face of it: the face
// By its index, the point by its weights over the face's corners and its height by the face's normal's. `readUp` gives
// How far the mesh's own normal looks up there, which a tree's leaves are lit by whichever way their cards stand
export interface MeshPaint {
  faces: Vector[];
  readFacePaint: (face: number, weights: Readonly<Vector>, up: number) => SurfacePaint;
  readUp: (face: number, weights: Readonly<Vector>) => number;
  vertices: Vector[];
}
