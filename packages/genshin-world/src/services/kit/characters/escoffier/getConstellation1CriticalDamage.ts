import type { Combatant } from "#src/models/kit/Combatant";
import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitHit } from "#src/models/kit/KitHit";

import { Element } from "#src/models/shared/Element";
import {
  CONSTELLATION_1_CRITICAL_DAMAGE,
  CONSTELLATION_1_STATUS_ID,
} from "#src/services/kit/characters/escoffier/constants";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { getKitHitElement } from "#src/services/kit/getKitHitElement";

// The CRIT DMG a Cryo strike gets from the window open on the Escoffier that owns it, read as the strike is priced
export const getConstellation1CriticalDamage = (
  ownerCharacterId: number,
  striker: Combatant,
  hit: KitHit,
  effects: readonly KitEffect[],
): number =>
  getKitHitElement(hit, striker) === Element.Cryo &&
  checkIsKitStatusActive(effects, ownerCharacterId, CONSTELLATION_1_STATUS_ID)
    ? CONSTELLATION_1_CRITICAL_DAMAGE
    : 0;
