import type { Combatant } from "#src/models/kit/Combatant";

import { Attribute } from "#src/models/character/Attribute";
import {
  SANGUINE_ROUGE_HEALTH_SHARE,
  SANGUINE_ROUGE_PYRO_DAMAGE_BONUS,
} from "#src/services/kit/characters/huTao/constants";
import { ASCENSION_4 } from "#src/services/kit/constants";

// Sanguine Rouge, as gcsim v2.47.2 hutao/asc.go gives it: from Ascension 4, her Pyro DMG Bonus is 33% while her HP is
// At or under half
export const getPassiveBonuses = (
  combatant: Combatant,
  healthShare: number,
): { amount: number; attribute: Attribute }[] =>
  combatant.ascension < ASCENSION_4 || healthShare > SANGUINE_ROUGE_HEALTH_SHARE
    ? []
    : [{ amount: SANGUINE_ROUGE_PYRO_DAMAGE_BONUS, attribute: Attribute.PyroDamageBonus }];
