import type { KitContext } from "#src/models/kit/KitContext";

import {
  ASCENSION_4_ATTACK_COUNT,
  ASCENSION_4_COUNT_STATUS_ID,
  ASCENSION_4_SKILL_COOLDOWN_REDUCTION_SECONDS,
} from "#src/services/kit/characters/noelle/constants";
import { resetAscension4Count } from "#src/services/kit/characters/noelle/resetAscension4Count";
import { addKitStatus } from "#src/services/kit/effects/addKitStatus";
import { findKitStatus } from "#src/services/kit/effects/findKitStatus";
import { getPartyMember } from "#src/services/party/getPartyMember";

// The count an attack adds to Ascension 4's, which a fourth one spends on the skill's cooldown
export const countAttack = ({ kitEffectState, party }: KitContext, characterId: number): void => {
  const stacks = (findKitStatus(kitEffectState.effects, characterId, ASCENSION_4_COUNT_STATUS_ID)?.stacks ?? 0) + 1;
  if (stacks < ASCENSION_4_ATTACK_COUNT) {
    addKitStatus(kitEffectState, characterId, {
      id: ASCENSION_4_COUNT_STATUS_ID,
      secondsRemaining: Number.POSITIVE_INFINITY,
      stacks,
    });
    return;
  }
  resetAscension4Count(kitEffectState, characterId);
  const partyMember = getPartyMember(party, characterId);
  if (partyMember.skillCooldownSeconds > 0)
    partyMember.skillCooldownSeconds = Math.max(
      0,
      partyMember.skillCooldownSeconds - ASCENSION_4_SKILL_COOLDOWN_REDUCTION_SECONDS,
    );
};
