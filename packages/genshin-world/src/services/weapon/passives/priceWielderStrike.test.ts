import type { Enemy } from "#src/models/enemy/Enemy";
import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";
import type { KitStrike } from "#src/models/kit/KitStrike";

import { describe } from "vitest";

// The DMG Bonus a strike by the given member takes from the wielder's weapon: its own hook for the wielder's strike,
// And the party hook it lends the others
export const priceWielderStrike = (
  context: KitContext,
  wielder: Combatant,
  striker: Combatant,
  enemy: Enemy,
): number => {
  const strike: KitStrike = { body: context.body, combatant: striker, hit: striker.kit.plungeCollision };
  const { characterIdCombatantMap, kitEffectState, party } = context;
  if (striker === wielder) return wielder.kit.getStrikeDamageBonus?.(strike, enemy, party, kitEffectState.effects) ?? 0;
  return (
    wielder.kit.getPartyStrikeBonus?.(wielder, strike, enemy, party, kitEffectState.effects, characterIdCombatantMap)
      ?.damageBonus ?? 0
  );
};

describe.todo("priceWielderStrike");
