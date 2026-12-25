import type { StackFitOptions } from "#src/models/genshinAssets/fit/StackFitOptions";
import type { Vector } from "#src/models/shared/Vector";
import type { StatueStack } from "genshin-engine";

import { computeTriangleArea } from "#src/services/genshinAssets/fit/computeTriangleArea";
import { ORIGIN } from "#src/services/genshinAssets/fit/constants";
import { createNearestColourReader } from "#src/services/genshinAssets/fit/createNearestColourReader";
import { fitStatueComponent } from "#src/services/genshinAssets/fit/fitStatueComponent";
import { sampleMeshSurface } from "#src/services/genshinAssets/fit/sampleMeshSurface";
import { splitMeshComponents } from "#src/services/genshinAssets/fit/splitMeshComponents";
import {
  STACK_FIT_MIN_SAMPLE_COUNT,
  STATUE_COLOUR_NEAREST_COUNT,
  STATUE_FIT_SEED,
} from "#src/services/genshinAssets/shared/constants";
import { createSeededRandom } from "genshin-engine";

// A mesh as the statue kit's stacks, a piece at a time: the pieces its triangles join into (`splitMeshComponents`),
// Each fitted as one upright stack or as blades by `fitStatueComponent`, with the same seed a piece so a refit changes
// Nothing. `readFaceColour` gives the colour, in linear light, at a point on a face of the mesh, the face by its index
// Among `faces` and the point by its weights over the face's corners; a stack's vertices take the mean of the piece's
// Points nearest them. A piece is read by as many points as its area earns at the options' density, so a jewel costs
// Less than the blade it sits on. Returns each piece's stacks with the score they were chosen at
export const fitMeshPieces = (
  vertices: readonly Vector[],
  faces: readonly Vector[],
  readFaceColour: (face: number, weights: Readonly<Vector>) => Vector,
  options: StackFitOptions,
): { score: number; stacks: StatueStack[] }[] =>
  splitMeshComponents(vertices, faces).map((pieceFaceIndices) => {
    const pieceFaces = pieceFaceIndices.map((face): Vector => faces[face] ?? [0, 0, 0]);
    const random = createSeededRandom(STATUE_FIT_SEED);
    const area = pieceFaces.reduce(
      (sum, [first, second, third]) =>
        sum + computeTriangleArea(vertices[first] ?? ORIGIN, vertices[second] ?? ORIGIN, vertices[third] ?? ORIGIN),
      0,
    );
    // A piece of no area is read by the floor alone: a density of Infinity makes its zero area NaN, not points
    const wantedSampleCount = area > 0 ? Math.ceil(area * options.sampleDensity) : 0;
    const sampleCount = Math.min(options.sampleCount, Math.max(STACK_FIT_MIN_SAMPLE_COUNT, wantedSampleCount));
    const pointSamples = sampleMeshSurface(vertices, pieceFaces, sampleCount, random);
    const points = pointSamples.map(({ point }) => point);
    const colours = pointSamples.map(({ face, weights }) => readFaceColour(pieceFaceIndices[face] ?? 0, weights));
    // A piece read by few points is scored on no more
    const scoreSampleCount = Math.min(options.scoreSampleCount, sampleCount);
    const samples = sampleMeshSurface(vertices, pieceFaces, scoreSampleCount, random);
    return fitStatueComponent(
      points,
      samples,
      random,
      createNearestColourReader(points, colours, STATUE_COLOUR_NEAREST_COUNT, options.sectionHeight),
      { ...options, scoreSampleCount },
    );
  });
