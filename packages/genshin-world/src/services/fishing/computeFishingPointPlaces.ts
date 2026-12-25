import type { FishingPointPlace } from "#src/models/fishing/FishingPointPlace";
import type { RegionId } from "#src/models/shared/RegionId";

// The fishing points that show, those of each region whose stock still has fish at the hour, in the region order given
export const computeFishingPointPlaces = (
  fishingPoints: Readonly<Partial<Record<RegionId, FishingPointPlace[]>>>,
  regionIds: RegionId[],
  checkHasStock: (region: RegionId) => boolean,
): FishingPointPlace[] =>
  regionIds.filter((region) => checkHasStock(region)).flatMap((region) => fishingPoints[region] ?? []);
