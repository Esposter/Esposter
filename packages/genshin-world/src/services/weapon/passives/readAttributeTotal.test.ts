import type { Attribute } from "#src/models/character/Attribute";
import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";

import { getBuffedCombatant } from "#src/services/kit/effects/getBuffedCombatant";
import { describe } from "vitest";

export const readAttributeTotal = (context: KitContext, wielder: Combatant, attribute: Attribute): number =>
  getBuffedCombatant(wielder, context.kitEffectState.effects, context.party, context.characterIdCombatantMap).attributes
    .attributeTotalMap[attribute];

describe.todo("readAttributeTotal");
