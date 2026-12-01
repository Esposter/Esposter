import type { AbyssFloor } from "#src/models/spiralAbyss/AbyssFloor";
import type { AbyssPeriod } from "#src/models/spiralAbyss/AbyssPeriod";

import { checkIsAbyssCorridorFloor } from "#src/services/spiralAbyss/checkIsAbyssCorridorFloor";

// The floors the entry offers: the current period's floors in the Moon Spire, and the Corridor's eight when no period
// Is open
export const getAbyssFloorsOffered = (floors: readonly AbyssFloor[], period: AbyssPeriod | undefined): AbyssFloor[] =>
  period === undefined
    ? floors.filter((floor) => checkIsAbyssCorridorFloor(floor))
    : floors.filter(({ id }) => period.floorIds.includes(id));
