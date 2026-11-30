// A piece's share of the ground at a signed distance from its outline, given the share its neighbours take there. The
// Share is smoothstepped from none a blend's width outside the outline to all of it at the outline, when no neighbour's
// Band reaches the point, so an outer edge holds the piece's own surface to its outline and blends outward. Where the
// Neighbours take their full share, it is all of it only a blend's width inside, so a seam's band is centred on
// The seam. Between, the ramp widens continuously with the neighbours' share, so the height has no step where a
// Neighbour's band begins
export const getTerrainBlendShare = (signedDistance: number, blendWidth: number, neighbourShare: number): number => {
  const t = Math.min(Math.max((signedDistance + blendWidth) / (blendWidth * (1 + neighbourShare)), 0), 1);
  return t * t * (3 - 2 * t);
};
