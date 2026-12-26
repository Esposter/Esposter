import type { MapPin } from "#src/models/map/MapPin";
import type { GroundPoint } from "genshin-engine";

import { checkIsSameMapPlace } from "#src/services/map/checkIsSameMapPlace";

// Every pin but the one on the place given
export const getOtherMapPins = (mapPins: readonly MapPin[], place: GroundPoint): MapPin[] =>
  mapPins.filter((mapPin) => !checkIsSameMapPlace(mapPin, place));
