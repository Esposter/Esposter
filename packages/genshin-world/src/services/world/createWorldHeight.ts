import type { LaidRegion } from "#src/models/world/LaidRegion";
import type { RegionGround } from "#src/models/world/RegionGround";

import { GROUND_BLEND_WIDTH } from "#src/services/world/constants";
import { createTerrainPiecesHeight } from "#src/services/world/createTerrainPiecesHeight";
import { createGroundCutsDepth, createTerrainShapeHeight } from "genshin-engine/worker";

// The world's one ground: Windrise's, fitted to the game's terrain tiles round the oak's foot at the origin
// (`genshin:assets fit windrise`), as one record or as its quarters. Every plateau laid over it stands over the base as
// Its features do. A piece of a region's ground is the surface of its own outline, and stands alone inside it, blended
// Into the base and its neighbours across the outline's seam, so a piece's level never reaches the pieces beside it.
// Where a region's floors are laid over its ground, the ground is lowered beneath them
export const createWorldHeight = (
  baseGrounds: readonly [RegionGround, ...RegionGround[]],
  laidRegions: readonly LaidRegion[],
): ((x: number, z: number) => number) => {
  const laidGrounds = laidRegions.flatMap(({ grounds }) => grounds);
  const plateaus = laidGrounds.flatMap(({ domain, ground }) => (domain ? [] : [ground]));
  const pieces = laidGrounds.flatMap(({ domain, ground }) =>
    domain ? [{ domain, getHeight: createTerrainShapeHeight(ground) }] : [],
  );
  const getHeight = createTerrainPiecesHeight(
    createTerrainShapeHeight(...baseGrounds, ...plateaus),
    pieces,
    GROUND_BLEND_WIDTH,
  );
  const cutsDepths = laidRegions.flatMap(({ cuts }) => (cuts ? [createGroundCutsDepth(cuts)] : []));
  if (cutsDepths.length === 0) return getHeight;
  return (x, z) => cutsDepths.reduce((height, getDepth) => height - getDepth(x, z), getHeight(x, z));
};
