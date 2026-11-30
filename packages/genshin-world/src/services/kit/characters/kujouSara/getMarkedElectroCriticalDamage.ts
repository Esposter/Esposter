import type { KitEffect } from "#src/models/kit/KitEffect";
import type { KitStrike } from "#src/models/kit/KitStrike";

import { Element } from "#src/models/shared/Element";
import { C6_CRITICAL_DAMAGE, KUJOU_SARA_C6_MARK_ID } from "#src/services/kit/characters/kujouSara/constants";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { getKitHitElement } from "#src/services/kit/getKitHitElement";

// The CRIT DMG Constellation 6 adds to an Electro strike of a character holding its mark, whichever kit reads it
export const getMarkedElectroCriticalDamage = ({ combatant, hit }: KitStrike, effects: readonly KitEffect[]): number =>
  getKitHitElement(hit, combatant) === Element.Electro &&
  checkIsKitStatusActive(effects, combatant.characterId, KUJOU_SARA_C6_MARK_ID)
    ? C6_CRITICAL_DAMAGE
    : 0;
