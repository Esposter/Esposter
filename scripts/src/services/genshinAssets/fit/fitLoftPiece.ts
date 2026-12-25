import type { FittedLoft } from "#src/models/genshinAssets/fit/FittedLoft";
import type { SurfaceMesh } from "#src/models/genshinAssets/fit/SurfaceMesh";

import { createSurfaceDistance } from "#src/services/genshinAssets/fit/createSurfaceDistance";
import { fitLoft } from "#src/services/genshinAssets/fit/fitLoft";
import { getLoftBases } from "#src/services/genshinAssets/fit/getLoftBases";
import { sampleMeshSurface } from "#src/services/genshinAssets/fit/sampleMeshSurface";
import { selectCoveredFaces } from "#src/services/genshinAssets/fit/selectCoveredFaces";
import { toLoftMesh } from "#src/services/genshinAssets/fit/toLoftMesh";
import {
  LOFT_EXACT_SHARE,
  LOFT_MAX_MISS_SHARE,
  LOFT_SAMPLE_COUNT,
  LOFT_SEED,
  LOFT_TRIANGLE_COST,
} from "#src/services/genshinAssets/shared/constants";
import { createSeededRandom, getLoftFaceCount } from "genshin-engine";

// A piece of a mesh as the one loft that serves it best over every frame it is tried in: the least distance between the
// Two surfaces, both ways, with the share of points off the other surface and the triangles drawn charged against it. A
// Loft lying on the piece in no more triangles than the piece's own is taken as found, since no other frame betters it
export const fitLoftPiece = (mesh: SurfaceMesh, tolerance: number): FittedLoft | undefined => {
  const random = createSeededRandom(LOFT_SEED);
  const getDistance = createSurfaceDistance(mesh);
  const samples = sampleMeshSurface(mesh.vertices, mesh.faces, LOFT_SAMPLE_COUNT, random);
  let best: ({ cost: number } & FittedLoft) | undefined;
  for (const basis of getLoftBases(mesh)) {
    const loft = fitLoft(mesh, basis, tolerance);
    if (!loft) continue;
    const faces = selectCoveredFaces(loft, mesh, getDistance, tolerance);
    if (faces.length === 0) continue;
    const drawnLoft = faces.length === getLoftFaceCount(loft) ? loft : { ...loft, faces };
    const surface = toLoftMesh([drawnLoft]);
    const getLoftDistance = createSurfaceDistance(surface);
    const distances = [
      ...samples.map(({ point }) => getLoftDistance(point).distance),
      ...sampleMeshSurface(surface.vertices, surface.faces, LOFT_SAMPLE_COUNT, random).map(
        ({ point }) => getDistance(point).distance,
      ),
    ];
    const distance = distances.reduce((sum, value) => sum + value, 0) / distances.length;
    const missShare = distances.filter((value) => value > tolerance).length / distances.length;
    const cost = distance / tolerance + missShare / LOFT_MAX_MISS_SHARE / 2 + surface.faces.length / LOFT_TRIANGLE_COST;
    if (!best || cost < best.cost) best = { cost, distance, loft: drawnLoft, missShare };
    if (distance <= tolerance * LOFT_EXACT_SHARE && surface.faces.length <= mesh.faces.length) break;
  }
  return best;
};
