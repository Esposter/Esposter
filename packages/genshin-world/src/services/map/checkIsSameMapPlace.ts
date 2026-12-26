import type { GroundPoint } from "genshin-engine";

// Whether two pins stand on one place, which makes them the same pin
export const checkIsSameMapPlace = (place: GroundPoint, otherPlace: GroundPoint): boolean =>
  place.x === otherPlace.x && place.z === otherPlace.z;
