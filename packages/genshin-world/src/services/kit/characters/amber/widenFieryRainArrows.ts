import type { KitHit } from "#src/models/kit/KitHit";

import { EVERY_ARROW_FINDS_ITS_TARGET_RADIUS_SHARE } from "#src/services/kit/characters/amber/constants";

// Ascension 1's arrows are the base arrows with each radius widened, as gcsim scales the burst's radius at Ascension 1
export const widenFieryRainArrows = (arrows: KitHit[]): KitHit[] =>
  arrows.map((arrow) => ({
    ...arrow,
    hitArea: { ...arrow.hitArea, radius: arrow.hitArea.radius * (1 + EVERY_ARROW_FINDS_ITS_TARGET_RADIUS_SHARE) },
  }));
