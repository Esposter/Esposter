import type { MapPin } from "#src/models/map/MapPin";

import { getOtherMapPins } from "#src/services/map/getOtherMapPins";
import { MAX_MAP_PIN_COUNT } from "#src/services/save/constants";

// The pins with one placed among them, in the stead of the one already on its place, and unchanged where it would be
// One more than the map holds
export const placeMapPin = (mapPins: readonly MapPin[], mapPin: MapPin): readonly MapPin[] => {
  const otherPins = getOtherMapPins(mapPins, mapPin);
  return otherPins.length < MAX_MAP_PIN_COUNT ? [...otherPins, mapPin] : mapPins;
};
