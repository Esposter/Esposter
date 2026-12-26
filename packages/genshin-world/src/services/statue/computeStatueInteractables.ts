import type { Interactable } from "#src/models/interaction/Interactable";
import type { PlaceLandmark } from "#src/services/world/PlaceLandmark";

import { getStatueRegionId } from "#src/services/statue/getStatueRegionId";
import { InteractionKind } from "genshin-interface";

// The unlocked Statues of The Seven, each an Activate interactable under the name the caller gives it. Which activation
// Opens the Worship screen is the statues store's interaction entry: a resonated statue's, while one not yet resonated
// With resonates
export const computeStatueInteractables = (
  unlockedLandmarks: PlaceLandmark[],
  name: string,
  getGroundHeight: (x: number, z: number) => number,
): Interactable[] =>
  unlockedLandmarks.flatMap(({ heightOffset, id, position: { x, z } }) =>
    getStatueRegionId(id) === undefined
      ? []
      : [{ id, kind: InteractionKind.Activate, name, position: { x, y: getGroundHeight(x, z) + heightOffset, z } }],
  );
