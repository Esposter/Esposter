import type { GroundPoint } from "genshin-engine";

import { CAPITAL_VIEW_METRES } from "#src/services/genshinAssets/world/constants";

// The half side of the square round a place that its open world is read across, in metres: the capital's view, or as
// Far as the farthest of the cameras its references are shot from, so what a reference shows is there to compare
export const computeViewMetres = (place: GroundPoint, cameraPlaces: readonly GroundPoint[]): number =>
  Math.max(
    CAPITAL_VIEW_METRES,
    ...cameraPlaces.map(({ x, z }) => Math.ceil(Math.max(Math.abs(x - place.x), Math.abs(z - place.z)))),
  );
