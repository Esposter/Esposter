import type { Attribute } from "#src/models/character/Attribute";
import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";

import { getBuffedCombatant } from "#src/services/kit/effects/getBuffedCombatant";
import { describe } from "vitest";

// A combatant's total of an attribute, priced with the buffs the kit's effects in the context hold on it
export const getBuffedAttributeTotal = (combatant: Combatant, context: KitContext, attribute: Attribute): number =>
  getBuffedCombatant(combatant, context.kitEffectState.effects, context.party, context.characterIdCombatantMap)
    .attributes.attributeTotalMap[attribute];

describe.todo("getBuffedAttributeTotal");
