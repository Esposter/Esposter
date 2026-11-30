import type { KitContext } from "#src/models/kit/KitContext";
import type { KitHit } from "#src/models/kit/KitHit";

import { AttackTag } from "#src/models/combat/AttackTag";
import { Element } from "#src/models/shared/Element";
import {
  CONSTELLATION_1_START_FRAMES,
  CONSTELLATION_1_TALENT_MULTIPLIER,
} from "#src/services/kit/characters/keqing/constants";
import { castKitSummon } from "#src/services/kit/effects/castKitSummon";
import { toKitSeconds } from "#src/services/shared/toKitSeconds";

// Constellation 1's two Electro hits on the recast, copied from its own hit so each keeps its hitmark's tags
export const addConstellation1Hits = (
  { activeCombatant: combatant, body, kitEffectState }: KitContext,
  recastHit: KitHit,
): void => {
  castKitSummon(
    kitEffectState,
    body,
    combatant,
    [
      {
        ...recastHit,
        element: Element.Electro,
        hitmarkSeconds: toKitSeconds(CONSTELLATION_1_START_FRAMES),
        poiseDamage: 0,
        talentMultiplier: CONSTELLATION_1_TALENT_MULTIPLIER,
      },
      { ...recastHit, element: Element.Electro, poiseDamage: 0, talentMultiplier: CONSTELLATION_1_TALENT_MULTIPLIER },
    ],
    { attackTag: AttackTag.ElementalSkill },
  );
};
