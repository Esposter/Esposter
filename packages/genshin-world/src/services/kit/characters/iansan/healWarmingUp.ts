import type { KitContext } from "#src/models/kit/KitContext";

import {
  IANSAN_WARMING_UP_ID,
  WARMING_UP_HEAL_ATTACK_PERCENT,
  WARMING_UP_ICD_ID,
  WARMING_UP_ICD_SECONDS,
} from "#src/services/kit/characters/iansan/constants";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { changeKitMemberHealth } from "#src/services/kit/effects/changeKitMemberHealth";
import { checkIsKitStatusActive } from "#src/services/kit/effects/checkIsKitStatusActive";
import { getBuffedAttack } from "#src/services/kit/effects/getBuffedAttack";

// The heal a restore of points gives the active character, as gcsim's a4Heal gives it, once the status is up and its
// Cooldown is not, which the cooldown then starts
export const healWarmingUp = (context: KitContext, characterId: number): void => {
  const { activeCombatant, characterIdCombatantMap, kitEffectState } = context;
  const { effects } = kitEffectState;
  if (
    !checkIsKitStatusActive(effects, characterId, IANSAN_WARMING_UP_ID) ||
    checkIsKitStatusActive(effects, characterId, WARMING_UP_ICD_ID)
  )
    return;
  const iansan = characterIdCombatantMap.get(characterId);
  if (!iansan) return;
  const attack = getBuffedAttack(iansan, context);
  changeKitMemberHealth(context, iansan, activeCombatant.characterId, attack * WARMING_UP_HEAL_ATTACK_PERCENT);
  addKitStatus(kitEffectState, characterId, { id: WARMING_UP_ICD_ID, secondsRemaining: WARMING_UP_ICD_SECONDS });
};
