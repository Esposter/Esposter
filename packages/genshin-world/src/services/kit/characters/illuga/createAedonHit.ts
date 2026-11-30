import type { Combatant } from "#src/models/kit/Combatant";
import type { KitHit } from "#src/models/kit/KitHit";

import { Element } from "#src/models/shared/Element";
import { AEDON_DEFENSE_SHARE, AEDON_ELEMENTAL_MASTERY_SHARE } from "#src/services/kit/characters/illuga/constants";
import { elementalMasteryMultiplier } from "#src/services/kit/elementalMasteryMultiplier";
import { takeOne } from "@esposter/shared";

// The Aedon hit Constellation 2 summons, priced from Illuga's Elemental Mastery and DEF. Its area is the burst's first
// Hit's, and its hitmark and poise are taken as none, since the talent's text gives no area or hitmark of its own
export const createAedonHit = (combatant: Combatant): KitHit => ({
  additiveBaseDamageBonus: (striker) =>
    elementalMasteryMultiplier(striker, AEDON_ELEMENTAL_MASTERY_SHARE) +
    striker.attributes.defense * AEDON_DEFENSE_SHARE,
  element: Element.Geo,
  hitArea: takeOne(combatant.kit.elementalBurst.hits).hitArea,
  hitmarkSeconds: 0,
  // A Geo hit with no record, blunt as the wiki's Geo rule makes it
  isBlunt: true,
  poiseDamage: 0,
  talentMultiplier: 0,
  targetIndex: 0,
});
