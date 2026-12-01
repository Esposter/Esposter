import type { AbyssFloor } from "#src/models/spiralAbyss/AbyssFloor";

import { ABYSS_CORRIDOR_LAST_FLOOR_INDEX } from "#src/services/spiralAbyss/constants";

// Whether a floor is one of the Corridor's, the floors before the Moon Spire
export const checkIsAbyssCorridorFloor = (floor: AbyssFloor): boolean => floor.index <= ABYSS_CORRIDOR_LAST_FLOOR_INDEX;
