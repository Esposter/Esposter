import type { RegionId } from "#src/models/shared/RegionId";
import type { RockLandmark } from "#src/models/world/RockLandmark";
import type { RockRecord } from "#src/models/world/RockRecord";

import { LandmarkKind } from "#src/models/world/LandmarkKind";
import { InvalidOperationError, Operation } from "@esposter/shared";

// A rocks record as its rock landmarks, one for each place a rock stands in. A hull no place stands is drawn nowhere,
// And a place whose hull the record does not hold is a broken record, so it is an error rather than a rock left out
export const toRockLandmarks = (regionId: RegionId, { hulls, placements }: RockRecord): RockLandmark[] =>
  placements.map(({ hull, position, rotation, scale }, index) => {
    const boxes = hulls[hull];
    if (boxes === undefined)
      throw new InvalidOperationError(Operation.Read, hull, "has no hull in its region's rocks record");
    return {
      boxes,
      hull,
      id: `${regionId}-rock-${index}`,
      kind: LandmarkKind.Rock,
      place: position,
      scale,
      turn: rotation,
    };
  });
