import type { RegionData } from "#src/models/world/RegionData";
import type { ResidentSpot } from "#src/models/world/ResidentSpot";
import type { GroundPoint } from "genshin-engine";

import { findGoToPlace } from "#src/services/quest/findGoToPlace";
import { checkIsPlaceLandmark } from "#src/services/world/PlaceLandmark";

// Where an objective's target stands among the regions in reach, for the navigation marker to point at.
// A go-to place names a resident or landmark, or the resident whose talk it names, at the spot they are shown at now.
// An enemy or an item to collect is placed by no region data yet.
// Neither is a target out of reach, or a resident absent at this hour, so none of them is found.
export const findQuestTargetPosition = (
  regionDataMap: ReadonlyMap<string, RegionData>,
  residentSpots: ReadonlyMap<string, ResidentSpot>,
  targetId: string,
): GroundPoint | undefined => {
  const goToPlace = findGoToPlace(regionDataMap, targetId);
  if (goToPlace) return goToPlace.position;
  const regionDatas = [...regionDataMap.values()];
  const resident = regionDatas
    .flatMap(({ residents }) => residents)
    .find(({ id, talkId }) => id === targetId || talkId === targetId);
  if (resident) return residentSpots.get(resident.id)?.position;
  return regionDatas
    .flatMap(({ landmarks }) => landmarks.filter((landmark) => checkIsPlaceLandmark(landmark)))
    .find(({ id }) => id === targetId)?.position;
};
