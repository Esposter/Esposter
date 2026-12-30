import type { LaidRegion } from "#src/models/world/LaidRegion";

// The regions laid over Windrise's ground with the arriving grounds of one of them laid too, after those it held. The
// Region keeps the paint and the cuts it already has, which every arrival of it shares
export const layRegionGrounds = (
  laidRegionMap: ReadonlyMap<string, LaidRegion>,
  regionId: string,
  arriving: LaidRegion,
): ReadonlyMap<string, LaidRegion> => {
  const laidRegion = laidRegionMap.get(regionId);
  return new Map(laidRegionMap).set(
    regionId,
    laidRegion ? { ...laidRegion, grounds: [...laidRegion.grounds, ...arriving.grounds] } : arriving,
  );
};
