import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffect } from "#src/models/kit/KitEffect";

import { checkIsUpgraded } from "#src/services/kit/characters/nicole/checkIsUpgraded";
import { CONSTELLATION_6_DEFENCE_IGNORED } from "#src/services/kit/characters/nicole/constants";

// The share of its enemy's defence a hit ignores under her sixth constellation, when its striker holds her upgrade
export const getC6DefenceIgnored = (
  constellationCount: number,
  striker: Combatant,
  effects: readonly KitEffect[],
  sixthConstellation: number,
): number =>
  constellationCount >= sixthConstellation && checkIsUpgraded(effects, striker.characterId)
    ? CONSTELLATION_6_DEFENCE_IGNORED
    : 0;
