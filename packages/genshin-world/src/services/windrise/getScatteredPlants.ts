import type { WindrisePlant } from "#src/models/windrise/WindrisePlant";

import { WindrisePartFamily } from "#src/models/windrise/WindrisePartFamily";
import { WindrisePartFamilyMeshRegexMap } from "#src/services/windrise/WindrisePartFamilyMeshRegexMap";

// The plants the scatter draws, which leave out the oak: its landmark already stands it once, so a placed copy of it
// Would be drawn over the landmark's own
export const getScatteredPlants = (plants: WindrisePlant[]): WindrisePlant[] =>
  plants.filter(({ name }) => !WindrisePartFamilyMeshRegexMap[WindrisePartFamily.Oak].test(name));
