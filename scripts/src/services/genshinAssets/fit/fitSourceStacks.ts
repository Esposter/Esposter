import type { PartSource } from "#src/models/genshinAssets/fit/PartSource";
import type { Vector } from "#src/models/shared/Vector";
import type { StatueStack } from "genshin-engine";

import { fitCutMeshPieces } from "#src/services/genshinAssets/fit/fitCutMeshPieces";
import { fitMeshPieces } from "#src/services/genshinAssets/fit/fitMeshPieces";
import { readMeshPaint } from "#src/services/genshinAssets/fit/readMeshPaint";
import { roundStack } from "#src/services/genshinAssets/fit/roundStack";
import { sampleMeshSurface } from "#src/services/genshinAssets/fit/sampleMeshSurface";
import { scoreStandIn } from "#src/services/genshinAssets/fit/scoreStandIn";
import { thinStack } from "#src/services/genshinAssets/fit/thinStack";
import { toStackMesh } from "#src/services/genshinAssets/fit/toStackMesh";
import {
  STACK_TRIANGLE_BUDGET,
  STATUE_DECIMALS,
  STATUE_FIT_DISTANCE_METRES,
  STATUE_FIT_SAMPLE_COUNT,
  STATUE_FIT_SEED,
} from "#src/services/genshinAssets/shared/constants";
import { takeOne } from "@esposter/shared";
import { createSeededRandom } from "genshin-engine";

// A sculpted part as the statue kit's stacks in its mesh's own frame, each vertex in the colour its material paints it.
// The part is fitted both ways the kit has: cut across each piece, which holds a bent ribbon or an open petal, and as
// Whole pieces, which holds a column or a leaf in far fewer triangles. The fit nearer the mesh's surface is taken of
// Those within the triangles a part may draw, or the lighter where neither is, read over as many points as a piece is
// Fitted from, since fewer lie further apart than the two fits do
export const fitSourceStacks = async (assets: string, source: PartSource): Promise<StatueStack[]> => {
  const { faces, readFacePaint, vertices } = await readMeshPaint(assets, source);
  const readFaceColour = (face: number, weights: Readonly<Vector>): Vector => readFacePaint(face, weights, 0).colour;
  const fits = [
    fitCutMeshPieces(vertices, faces, readFaceColour),
    fitMeshPieces(vertices, faces, readFaceColour).flatMap(({ stacks }) => stacks),
  ].map((fittedStacks) => {
    const stacks = fittedStacks.map((stack) => roundStack(thinStack(stack), STATUE_DECIMALS));
    const random = createSeededRandom(STATUE_FIT_SEED);
    const samples = sampleMeshSurface(vertices, faces, STATUE_FIT_SAMPLE_COUNT, random);
    const stackMesh = toStackMesh(stacks);
    return {
      score: scoreStandIn(samples, stackMesh, STATUE_FIT_SAMPLE_COUNT, random, STATUE_FIT_DISTANCE_METRES),
      stacks,
      triangleCount: stackMesh.faces.length,
    };
  });
  const affordableFits = fits.filter(({ triangleCount }) => triangleCount <= STACK_TRIANGLE_BUDGET * faces.length);
  const { stacks } =
    affordableFits.length > 0
      ? takeOne(affordableFits.toSorted((firstFit, secondFit) => firstFit.score - secondFit.score))
      : takeOne(fits.toSorted((firstFit, secondFit) => firstFit.triangleCount - secondFit.triangleCount));
  return stacks;
};
