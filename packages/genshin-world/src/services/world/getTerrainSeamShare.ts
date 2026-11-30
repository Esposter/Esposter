import { getTerrainBlendShare } from "#src/services/world/getTerrainBlendShare";

// The share a piece takes across a seam whose other side is full: the centred band, all of it a blend's width inside
// And none a blend's width outside. Each piece's share here is what its neighbours take from the point
export const getTerrainSeamShare = (signedDistance: number, blendWidth: number): number =>
  getTerrainBlendShare(signedDistance, blendWidth, 1);
