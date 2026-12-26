import type { MapRelief } from "#src/models/map/MapRelief";
import type { Catalogue } from "#src/models/world/Catalogue";

import { checkIsGameDataKey } from "#src/services/data/checkIsGameDataKey";
import { getGameDataRecord } from "#src/services/data/getGameDataRecord";
import { computeRegionReliefBox } from "#src/services/map/computeRegionReliefBox";
import { getRegionReliefKey } from "#src/services/map/getRegionReliefKey";
import { getHostedAssetUrl } from "hosted-assets";

// The land of every region with an area lit, in the catalogue's order. A region whose land is not published is left
// Out, and the map shows its lit areas in one flat colour
export const computeMapReliefs = (
  { regions }: Catalogue,
  litAreaIds: ReadonlySet<string>,
  gameDataBaseUrl: string,
): MapRelief[] =>
  regions.flatMap((region) => {
    const key = getRegionReliefKey(region.id);
    const box = computeRegionReliefBox(region);
    return box && checkIsGameDataKey(key) && region.areas.some(({ id }) => litAreaIds.has(id))
      ? [{ ...box, regionId: region.id, url: getHostedAssetUrl(gameDataBaseUrl, getGameDataRecord(key)) }]
      : [];
  });
