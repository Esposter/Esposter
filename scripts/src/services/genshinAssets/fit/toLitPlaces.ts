import type { LitPlace } from "#src/models/genshinAssets/fit/LitPlace";
import type { LoftsRecord } from "genshin-world";

import { computeMeanVector } from "#src/services/shared/computeMeanVector";

// Every place a region's lofts give off light at, its windows and its lamps
export const toLitPlaces = ({ lofts, placements }: LoftsRecord): LitPlace[] => {
  const meshGlowMap = new Map(
    Object.entries(lofts).flatMap(([mesh, parts]) => {
      const glows = parts.flatMap(({ glow }) => (glow ? [glow] : []));
      return glows.length > 0 ? [[mesh, computeMeanVector(glows)] as const] : [];
    }),
  );
  return placements.flatMap(({ mesh, position }) => {
    const glow = meshGlowMap.get(mesh);
    return glow ? [{ glow, position }] : [];
  });
};
