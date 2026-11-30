import type { Combatant } from "#src/models/kit/Combatant";

import {
  ROCK_THE_BACKBONE_OF_EARTH_CONSTELLATION,
  ROCK_THE_BACKBONE_OF_EARTH_STELE_COUNT,
  STELE_COUNT,
} from "#src/services/kit/characters/zhongli/constants";

// The most Stone Steles that may stand at once
export const getMaxSteleCount = ({ constellationCount }: Combatant): number =>
  constellationCount >= ROCK_THE_BACKBONE_OF_EARTH_CONSTELLATION ? ROCK_THE_BACKBONE_OF_EARTH_STELE_COUNT : STELE_COUNT;
