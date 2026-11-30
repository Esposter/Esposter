import type { Combatant } from "#src/models/kit/Combatant";
import type { KitContext } from "#src/models/kit/KitContext";

import { Attribute } from "#src/models/character/Attribute";
import {
  VITALITY_BURST_CONSTELLATION,
  VITALITY_BURST_HYDRO_DAMAGE_BONUS,
} from "#src/services/kit/characters/barbara/constants";
import { buffKitMember } from "#src/services/kit/effects/buffKitMember";
import { changeKitMemberHealth } from "#src/services/kit/effects/changeKitMemberHealth";
import { getDeployedCharacterIds } from "#src/services/party/getDeployedCharacterIds";

// The Melody Loop's tick, written for Barbara as she cast it, with its heal in HP. Each heals the character on the
// Field by the regeneration, and the first gives every other member of the team Vitality Burst's Hydro DMG Bonus from
// Two constellations, for the loop's seconds
export const createMelodyLoopTick =
  (owner: Combatant, regenerationHeal: number, loopSeconds: number) =>
  (context: KitContext, tickIndex: number): void => {
    const { activeCombatant, kitEffectState, party } = context;
    changeKitMemberHealth(context, owner, activeCombatant.characterId, regenerationHeal);
    if (tickIndex > 0 || owner.constellationCount < VITALITY_BURST_CONSTELLATION) return;
    for (const characterId of getDeployedCharacterIds(party))
      if (characterId !== owner.characterId)
        buffKitMember(kitEffectState, characterId, {
          amount: VITALITY_BURST_HYDRO_DAMAGE_BONUS,
          attribute: Attribute.HydroDamageBonus,
          secondsRemaining: loopSeconds,
        });
  };
