import type { ChestPlace } from "#src/models/chest/ChestPlace";
import type { GadgetRow } from "#src/models/gadget/GadgetRow";
import type { PuzzlePlace } from "#src/models/puzzle/PuzzlePlace";
import type { GroundPoint } from "genshin-engine";

import { GadgetKind } from "#src/models/gadget/GadgetKind";
import { findSeelieDetectorTarget } from "#src/services/gadget/findSeelieDetectorTarget";
import { findTreasureCompassTarget } from "#src/services/gadget/findTreasureCompassTarget";

// The place a used detector points to. A Treasure Compass names its city's region, so it points to the nearest unopened
// Box of that region. A detector that names no region is the Seelie detector, which points to the nearest unsettled
// Seelie of the region the player stands in, so the caller passes that region's places. A gadget of any other kind
// Points to nothing
export const computeDetectorTarget = (
  gadget: GadgetRow,
  {
    chestPlaces,
    openedChestIds,
    position,
    puzzlePlaces,
    settledSeelieIds,
  }: {
    chestPlaces: readonly ChestPlace[];
    openedChestIds: ReadonlySet<string>;
    position: GroundPoint;
    puzzlePlaces: readonly PuzzlePlace[];
    settledSeelieIds: ReadonlySet<string>;
  },
): ChestPlace | PuzzlePlace | undefined => {
  if (gadget.kind !== GadgetKind.Detector) return undefined;
  if (gadget.region) return findTreasureCompassTarget(chestPlaces, openedChestIds, position);
  return findSeelieDetectorTarget(puzzlePlaces, settledSeelieIds, position);
};
